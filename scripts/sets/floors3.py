from floors import B
from gen import *
F={'marble':'polished cream marble hall floor, large square slabs, faint veins','hcarpet':'dark teal hotel corridor carpet with small faded gold pattern','labtile':'clean white grey epoxy laboratory floor, faint tile joints, light scuffs','sand':'dry desert sand ground with small stones and tyre tracks','gravel':'grey railway gravel ballast ground','rock':'grey brown rocky mine ground, dusty trampled stones','steel':'worn steel plate floor with faded grey paint and rivets','dirt':'trampled brown dirt ground with sparse dry grass','tilemall':'shiny beige shopping mall floor tiles, light reflections'}
fetch([submit('f_'+k,v+B) for k,v in F.items()])
