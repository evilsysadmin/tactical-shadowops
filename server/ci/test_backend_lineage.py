"""Immutable Git tree equality for a fixed save API closure. No network."""
import copy
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock,patch

import backend_lineage as p
import subprocess

A='a'*40;B='b'*40;D='sha256:'+'c'*64;REPO='repos/evilsysadmin/tactical-shadowops'

def row(name,sha,typ='blob'):
    return {'path':name,'sha':sha,'mode':'040000' if typ=='tree' else '100644','type':typ}

def tree(sha,rows):return {'sha':sha,'truncated':False,'tree':rows}

class Evidence:
    def __init__(self):
        self.proof={'status':'ahead','ahead_by':82,'total_commits':82,'behind_by':0,'base_commit':{'sha':A},'merge_base_commit':{'sha':A}}
        self.source_root='1'*40;self.current_root='2'*40;self.server='3'*40;self.src='4'*40;self.gh='5'*40;self.workflows='6'*40
        dirs=[row('server',self.server,'tree'),row('src',self.src,'tree'),row('.github',self.gh,'tree'),row('.dockerignore','7'*40)]
        self.trees={self.source_root:tree(self.source_root,dirs+[row('art','8'*40,'tree')]),
                    self.current_root:tree(self.current_root,copy.deepcopy(dirs)+[row('art','9'*40,'tree')]),
                    self.server:tree(self.server,[row('Dockerfile','0'*40)]),
                    self.src:tree(self.src,[row('operativeRoster.js','d'*40),row('operativeIdentity.js','e'*40)]),
                    self.gh:tree(self.gh,[row('workflows',self.workflows,'tree')]),
                    self.workflows:tree(self.workflows,[row('api.yml','f'*40),row('save-image-ci.yml','a'*40),row('mongo-save-ci.yml','b'*40)])}
        self.calls=[]
    def call(self,path):
        self.calls.append(path)
        if path==REPO+'/compare/'+A+'...'+B+'?per_page=1':return self.proof
        if path==REPO+'/git/commits/'+A:return {'sha':A,'tree':{'sha':self.source_root}}
        if path==REPO+'/git/commits/'+B:return {'sha':B,'tree':{'sha':self.current_root}}
        if path.startswith(REPO+'/git/trees/'):
            return self.trees[path.rsplit('/',1)[1]]
        if path==REPO+'/git/ref/heads/main':return {'object':{'sha':B}}
        raise AssertionError(path)

class BackendLineageTests(unittest.TestCase):
    def test_exact_main_unchanged_and_tactics_not_expanded(self):
        call=Mock()
        self.assertEqual(p.classify('tactical-shadowops',A,A,call),'exact-main')
        self.assertEqual(p.classify('tactics-of-matthias',A,B,call),'source-superseded')
        call.assert_not_called()
    def test_frontend_changes_do_not_invalidate_exact_backend_inputs(self):
        e=Evidence()
        self.assertEqual(p.classify(p.TACTICAL,A,B,e.call),'backend-compatible-ancestor')
        self.assertFalse(any('recursive=1' in x or '/contents/' in x for x in e.calls))
        self.assertEqual(len([v for v in e.calls if '/compare/' in v]),1)
    def test_changed_server_or_ignore_input_blocks(self):
        for path in ('server','.dockerignore','src','.github'):
            e=Evidence()
            row=next(x for x in e.trees[e.current_root]['tree'] if x['path']==path)
            if path in ('src','.github','server'):
                old=row['sha'];new='c'*40;e.trees[new]=copy.deepcopy(e.trees[old]);e.trees[new]['sha']=new;row['sha']=new
                if path=='src':e.trees[new]['tree'][0]['sha']='0'*40
                elif path=='.github':
                    e.trees[new]['tree'][0]['sha']='7'*40
                    e.trees['7'*40]=copy.deepcopy(e.trees[e.workflows]);e.trees['7'*40]['sha']='7'*40;e.trees['7'*40]['tree'][0]['sha']='0'*40
                else:e.trees[new]['tree'][0]['sha']='0'*40
            else:row['sha']='0'*40
            with self.subTest(path=path):self.assertEqual(p.classify(p.TACTICAL,A,B,e.call),'backend-inputs-changed')
    def test_chapter_data_add_change_remove_or_type_change_is_backend_input(self):
        for change in ('add','edit','remove','symlink'):
            e=Evidence()
            if change!='add':e.trees[e.src]['tree'].append(row('campaignChapters.js','c'*40))
            target=next(x for x in e.trees[e.current_root]['tree'] if x['path']=='src')
            new='9'*40;e.trees[new]=copy.deepcopy(e.trees[e.src]);e.trees[new]['sha']=new;target['sha']=new
            rows=e.trees[new]['tree']
            if change=='add':rows.append(row('campaignChapters.js','b'*40))
            elif change=='edit':rows[-1]['sha']='b'*40
            elif change=='remove':rows.pop()
            else:rows[-1]['mode']='120000'
            with self.subTest(change=change):
                self.assertTrue(p.build_decision('push',B,{'before':A,'after':B,'forced':False},e.call))
                if change=='symlink':
                    with self.assertRaises(p.Blocked):p.classify(p.TACTICAL,A,B,e.call)
                else:self.assertEqual(p.classify(p.TACTICAL,A,B,e.call),'backend-inputs-changed')
        e=Evidence();e.trees[e.src]['tree'].append(row('campaignChapters.js','c'*40))
        self.assertEqual(p.classify(p.TACTICAL,A,B,e.call),'backend-compatible-ancestor')

    def test_divergence_truncation_or_symlink_never_admitted(self):
        for fault in ('diverge','truncate','symlink','wrong-commit','missing-required'):
            e=Evidence()
            if fault=='diverge':e.proof['status']='diverged'
            elif fault=='truncate':e.trees[e.current_root]['truncated']=True
            elif fault=='symlink':e.trees[e.current_root]['tree'][3]['mode']='120000'
            elif fault=='wrong-commit':e.current_root='0'*40
            elif fault=='missing-required':e.trees[e.current_root]['tree'].pop(0)
            with self.subTest(fault=fault),self.assertRaises((p.Blocked,KeyError)):p.classify(p.TACTICAL,A,B,e.call)
    def test_push_plan_and_uncertain_evidence(self):
        e=Evidence()
        event={'before':A,'after':B,'forced':False}
        self.assertFalse(p.build_decision('push',B,event,e.call))
        e.trees[e.current_root]['tree'][3]['sha']='0'*40
        self.assertTrue(p.build_decision('push',B,event,e.call))
        self.assertTrue(p.build_decision('push',B,event,Mock(side_effect=OSError())))
        self.assertTrue(p.build_decision('push',B,{**event,'forced':True},Mock()))
        self.assertTrue(p.build_decision('workflow_dispatch',B,{},Mock()))
        self.assertTrue(p.build_decision('pull_request',B,{},Mock()))

    def fresh_run(self, sha=A, run_id=42, duration=120):
        repo={'full_name':p.REPO}
        return {'id':run_id,'head_sha':sha,'head_branch':'main','event':'push','status':'completed','conclusion':'success',
                'repository':repo,'head_repository':repo,'run_attempt':1,'run_started_at':'2027-01-01T10:00:00Z',
                'updated_at':f'2027-01-01T10:{duration//60:02}:{duration%60:02}Z'}

    def public_fixture(self, runs, signing='success', receipt='success', **override):
        def read(path):
            if path==p.PUBLIC_RUNS:return {'workflow_runs':runs}
            assert p.PUBLIC_JOBS.fullmatch(path), path
            return {'total_count':1,'jobs':[{'name':p.PUBLISH_JOB,'head_sha':A,'run_attempt':1,'conclusion':'success',
                    'steps':[{'name':'Run actions/attest-build-provenance@v2','conclusion':signing},
                             {'name':'Record the candidate','conclusion':receipt}],**override}]}
        return Mock(side_effect=read)

    def test_candidate_renewal_margin_and_actual_signed_receipt(self):
        run=self.fresh_run()
        for commits,expected in [(1,'fresh'),(60,'fresh'),(61,'renew'),(100,'renew'),(101,'renew')]:
            e=Evidence();e.proof.update(ahead_by=commits,total_commits=commits)
            self.assertEqual(p.signed_candidate_freshness(B,e.call,self.public_fixture([run])),expected)
        for sign,receipt in [('skipped','success'),('success','skipped'),('failure','success')]:
            self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,self.public_fixture([run],sign,receipt)),'renew')
        self.assertEqual(p.signed_candidate_freshness(A,Evidence().call,self.public_fixture([run])),'fresh')
        self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,self.public_fixture([run],run_attempt=2)),'renew')
        self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,self.public_fixture([run],head_sha='c'*40)),'renew')

    def test_candidate_checks_are_bounded_and_advisory(self):
        fast=[self.fresh_run(run_id=i,duration=15) for i in range(1,51)]
        read=self.public_fixture(fast);self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,read),'renew');self.assertEqual(read.call_count,1)
        slow=[self.fresh_run(run_id=i) for i in range(1,51)]
        read=self.public_fixture(slow,receipt='skipped');self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,read),'renew');self.assertEqual(read.call_count,1+p.MAX_JOB_READS)
        self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,Mock(side_effect=OSError())),'unverified')
        self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,Mock(return_value={'workflow_runs':slow+[slow[0]]})),'unverified')
        other=self.fresh_run();other['head_repository']={'full_name':'other/repo'}
        read=self.public_fixture([other]);self.assertEqual(p.signed_candidate_freshness(B,Evidence().call,read),'renew');self.assertEqual(read.call_count,1)
        e=Evidence();e.proof['total_commits']=1000
        self.assertEqual(p.signed_candidate_freshness(B,e.call,self.public_fixture([self.fresh_run()])),'unverified')

    def test_publish_survives_frontend_advance_but_not_backend_change(self):
        e=Evidence()
        def read(path):
            if path==REPO+'/git/ref/heads/main':
                return {'ref':'refs/heads/main','object':{'type':'commit','sha':B}}
            return e.call(path)
        self.assertTrue(p.publication_decision(A,read))
        e.proof.update(ahead_by=101,total_commits=101)
        self.assertFalse(p.publication_decision(A,read))
        e.proof.update(ahead_by=82,total_commits=82)
        e.trees[e.current_root]['tree'][3]['sha']='0'*40
        self.assertFalse(p.publication_decision(A,read))
        self.assertTrue(p.publication_decision(B,read))
        with self.assertRaises((ValueError, KeyError)):
            p.publication_decision(A,Mock(return_value={}))

if __name__=='__main__':unittest.main()
