import {contactPrice} from './cityContacts.js';
import {campaignCasebook} from './campaignCasebook.js';
import {betranReconMatches} from './betranRecon.js';
import {quoteTemporaryHire,signTemporaryHire,cancelTemporaryHire} from './economy.js';
import {renderTemporaryHire} from './temporaryHireView.js';
import {createCampaignCasebookView} from './campaignCasebookView.js';
import {RESCUE_CELL,rescueMotionFrame} from './rescueMotion.js';
import {quoteSupplyRequest,orderSupply,dismissSupply,markSupplyMessagesRead} from './economy.js';
import {requestMessages} from './brokerRequests.js';
import {createBrokerBbs} from './brokerBbs.js';
import {DOG} from './securityDog.js';
import {openInfiltrationPlanner} from './infiltrationPlannerView.js';
import {chooseEntry,entryOf,entryPoints,entryWord} from './entryPoints.js';
import {renderEntryPicker} from './entryPicker.js';
import {nightLine,readGuide,roomLine,startNight,wordSpot,writeGuide} from './firstNight.js';
import './firstNight.css';
import {makeRises,riseSpot} from './risingConditions.js';
import {crewTalk,startTalk} from './crewTalk.js';
import './entryPicker.css';
import {infiltrationEntryClear,applyInfiltrationPlan,pendingPlanWaypoint} from './infiltrationPlan.js';
import {assetUrl} from './assetUrl.js';
import {patrolHesitating} from './guardMorale.js';
import {activePowerEvent} from './ambientEvent.js';
import {intelAvailable,intelExpired,intelRoundsRemaining,intelHidden} from './intelWindow.js';
import {woundApPenalty} from './woundReadiness.js';
import {limbWords} from './limbWounds.js';
import {inventoryThumbnail as prepItemArt} from './inventoryThumbnail.js';
import {hideoutCommsState} from './hideoutSignal.js';
import {mercenaryBoard,campaignLocked,QUIET_RADIO,campaignCover,CAMPAIGN_COVER} from './mercenaryCampaign.js';
import {storyDossierCopy,narrativeSignal,contractOutcomeTransmission} from './mercenaryDossiers.js';
import {visibleRescue,rescueAtPoint,rescueFieldOrders,drawRescueTarget} from './rescueField.js';
import {contractTally,extraDemands,unmetContractRequirements} from './mercenaryContractRequirements.js';
import {changerName,inTheirMoney} from './currency.js';
import {carriedGuns,expenseItems,gunBribe,jobExpenses,jobRoute} from './jobExpenses.js';
import {monthsOwed,lightsOut} from './upkeep.js';
import {openRentLetter} from './rentLetter.js';
import './jobSheet.css';
import {renderSheetCrew} from './sheetCrew.js';
import {yawn} from './lessons.js';
import {ghostRemark,isGhostly} from './companyRate.js';
import {SIDE_JOBS,asTold,sideJobOffers,recommendedSideJob,sideJobQuote,sideJobClosure,sideJobConflict,sideJobConflictWarning} from './mercenarySideJobs.js';
import {resolveSideJobSelection,sideJobLaunchUrl,sideJobSaveMatches,sideJobSettlement} from './mercenaryMissionContext.js';
import {isLegacyRealtimeSave,archiveLegacyRealtime} from './legacyRealtimeSave.js';
import {sessionLocked,verifySessionNavigation} from './sessionSuspension.js';
import {PHONE_QUERY} from './mobilePresentation.js';
import {createTouchOrderMode} from './touchOrderMode.js';
import {createTouchPress} from './touchPress.js';
import {renderContainerOrganizer} from './inventoryContainerView.js';
import {fieldActorTarget} from './fieldActorTarget.js';
import {mountOrderCard} from './orderCard.js';
import {renderTransferControls} from './carriedLootTransferView.js';
import {createLootDialog} from './lootDialog.js';
import {weaponDisplaySummary,attackChanceLabel,attackDisplayOutcome,attackFigures,attackBlockLabel,attackMarkerLabel} from './weaponDisplay.js';
import {guardDisrupted} from './guardDisruption.js';
import {normalizeEquipmentUnits} from './equipmentUnits.js';
import {carriedSerials,weaponHolder,mountPlan,mountOnWeapon,giveWeapon,stowWeapon} from './benchKit.js';
import {createLoadoutBoard} from './loadoutBoard.js';
import {kitBelts,renderKitBelts} from './kitBelt.js';
import {renderReportBill} from './reportBill.js';
import {renderNightBack} from './nightStory.js';
import {createAimView,figureImage} from './aimView.js';
import {LEAN,glide,leanIn,targetTag} from './fieldAim.js';
import './fieldAim.css';
import {clockFace,insideSeconds,runClock} from './missionClock.js';
import {createBodyPicker,bodiesInReach,needsBodyChoice} from './bodyPicker.js';
import {renderDiscardControls} from './carriedLootDiscard.js';
import {missionEquipmentUse} from './equipmentUse.js';
import {reconScope} from './reconnaissance.js';
import {plantSpared,sparedTonight} from './spared.js';
import {applyErrands,applyPrep} from './preparations.js';
import {renderPreparations} from './preparationsView.js';
import {renderReconnaissance} from './reconnaissanceView.js';
import {mountMedkitArt} from './weaponArt.js';
import {gameStorage} from './accountStorage.js';
import {collectedSalvageDisplay} from './missionSalvage.js';
import {renderReportSalvage} from './reportSalvageView.js';
import {renderCarriedLoot} from './carriedLootView.js';
import {renderInventorySlotStats} from './inventorySlotStats.js';
import {renderInventoryAccessory,renderInventoryWeaponArt} from './inventoryAccessoryView.js';
import {captureFieldWeaponIdentities,fieldWeaponIdentity,renderFieldWeaponIdentity} from './fieldWeaponIdentity.js';
import {recoverWithdrawalTransaction,hasPendingWithdrawal} from './withdrawalTransaction.js';
import {readRoster,bindRosterToMission,rosterMatchesMission} from './operativeRoster.js';
import {deploymentSelectionMatchesMission,restoreIssuedPersonnelMission} from './personnelDeployment.js';
import {createPersonnelView,personnelIdentity} from './personnelView.js';
import {captureCampaignWounds,captureFailedWounds,applyMercenaryMedical,mercenaryMedicalMatches,mercenaryMedicalStamp} from './mercenaryMedical.js';
import {applyPreparationCareer} from './preparationCareer.js';
import {createClinicView} from './clinicView.js';

import {resetLocalProgress} from './localProgressReset.js';
import {renderSquadServiceStats} from './squadServiceStats.js';
import {deploymentStockStatus} from './equipmentUnits.js';
import {renderSquadStock} from './squadStockView.js';
import {createNexoServices} from './nexoServices.js';
import {jammerDeploymentPlan,jammerRecoveryEvidence,lootedJammerRecovery} from './gadgetStock.js';
import {loadMarketBackdrop} from './art.js';
import {settleHunt,shareWith,buyPreparation,restCrew,discardAwayWeapons,homewardGuns,sceneGuns,leaveAtScene,blameGang,choosePapers,tradeWithNexo,decideLooseEnd,settleRent,travelTo,travelHome,changeBlade,changeMask,changeSupply,crewCraft,crewGunsmith,repairShopKnown,changeArmor,commitHelixChoice,acceptSideJobAdvance,cancelSideJobAdvance,lostContractRecoveryStatus,recoverLostContract,corruptContractRecoveryStatus,recoverCorruptContract,identifyEquipmentUnit,maintainEquipmentUnit,renameEquipmentUnit,changeMagazines,tagEquipmentUnit,upgradeEquipmentUnit,convertEquipmentCaliber,quoteMercenaryTreatment,treatMercenary,readMercenaryClinicPatients,quoteStoredCompanyHire,signStoredCompanyHire,readCompanyBriefing,readEconomy,buyReconnaissance,beginEconomyRunWithStock,settleEconomyRun,initializeEconomyLicenses,tradeWithBroker,sellWeaponUnit,crossHome,raidFacts,settleRaid,recordCampaignTrust,layLowNight} from './economy.js';
import {readAudioPreferences,writeAudioPreferences,audioChannelEnabled} from './audioPreferences.js';
import {planMagazines,changeSpares} from './magazines.js';
import {deploymentRoundNeeds,applyDeploymentRounds,deploymentRoundSummary,unarmedOperatives,carriedRoundsEvidence} from './deploymentRounds.js';
import {renderRoundChips,renderFunds,renderJobNote} from './briefingHead.js';
import {planLoads} from './magazinePlan.js';
import './weaponFittings.css';
import {createFittings} from './weaponFittings.js';
import {renderMagazineLoaders} from './magazineLoaderView.js';
import {patternsFor,writePattern} from './magazinePatterns.js';
import {nextRound,magazineOrder} from './roundDisplay.js';
// Which round the attack fires, when the magazine keeps a record.
const roundNote=a=>{const r=nextRound(a?.loadout?.slots?.[a?.loadout?.activeSlot]);return r?' ('+r.short.toLowerCase()+')':'';};
import {CAMPAIGN_ID,CAMPAIGN_STAGES,nextCampaignStage,resolveCampaignStage,recordCampaignOutcome,readCampaign,writeCampaign,applyCampaignMedical,campaignEvidenceLabel,applyCampaignStageSupplies,previewCampaignStageSupplies,campaignHandoff,chooseCampaignHandoff,campaignStageMedkitCandidates,campaignFollowup,resolveCampaignFollowup,recordCampaignFollowup} from './campaign.js';
import {DIFFICULTY_MODIFIERS,hasDifficultyModifier,toggleDifficultyModifier} from './difficultyModifiers.js';
import {raidCountdown} from './raid.js';
import {policeCountdown,policeOutcome} from './police.js';
import {planCountdown,planObjective,planMark,planHaul,planResult} from './missionPlan.js';
import {siegeDone,siegeHolder,siegeLabel} from './siege.js';
import {intimidateLabel} from './intimidate.js';
import {ASKS,isHeld} from './heldRival.js';
import {normalizeDifficulty,difficultyRecordSuffix,difficultyLabel,extractionCountdown} from './difficulty.js';
import {contractOutcome,readContractRecord,writeContractRecord,recordContractOutcome,contractRecordLabel,contractContactDebrief,wantsHarm} from './contracts.js';
import Phaser from 'phaser';
import {makeFrameClock} from './frameClock.js';
import {makeFrameDiagnostics} from './frameDiagnostics.js';
import {makeHoverQueue} from './hoverPreview.js';
import {makeCombatFx,drawCombatFx,actorCombatFrame,squadHitSeverity,damagePops,missPops,popFrame,stackPops} from './combatFx.js';
import {DOG_CELL,DOG_ART_SIZE,dogMotionFrame} from './securityDogArt.js';
import {routeRemainder,dashSegments} from './movePreviewVisual.js';
import {makeShotAudio} from './combatAudio.js';
import {makeActorMotion} from './actorMotion.js';
import {directionalArtMetrics} from './directionalArtMetrics.js';
import {makeDirectionalHeading} from './directionalHeading.js';
import {makeActionFeedback,drawActionFeedback} from './actionFeedback.js';
const shotAudio=makeShotAudio(effectsOutput);
import {makeDistantAudio} from './distantSounds.js';
import {makeCueTracker,makeFieldAudio} from './fieldAudio.js';
import {wetSteps} from './wetSteps.js';
import {makeMusicAudio} from './musicAudio.js';
const musicAudio=makeMusicAudio();
const cueTracker=makeCueTracker(),fieldAudio=makeFieldAudio(effectsOutput);
import {CLASSIC,makeOperation,parseOperationCode,randomOperationCode} from './operation.js';
import {AP_COST} from './turns.js';
import {showClinicPhoto} from './clinicPhoto.js';
import {mountHideoutDock,paintDockAvatar} from './hideoutDock.js';
import {stampDeploymentTraits} from './deploymentTraits.js';
import {barkFor,BARK_SECONDS,civilianBark} from './barks.js';
import {spreadWords} from './fieldWords.js';
import {builtCell} from './standingThings.js';
import {casingSpot,keepScars,scarsOf} from './battleScars.js';
import {STAIN,bodySign,breaths,stainDrops} from './bodySigns.js';
import {guardThreatState,guardLook,guardIntent} from './guardThreatVisual.js';
import {PERKS} from './perks.js';
import {NOISE,NOISE_VISIBLE,SMOKE,BLEED} from './noise.js';
import {noiseVisual} from './noiseVisual.js';
import {activeWeapon,FIRE_MODES,weaponDefinition} from './loadout.js';
import {accessorySlotStats,equipmentSlotLabel,isUnidentifiedSlot} from './accessoryLoadout.js';
import {createArmoryView} from './armoryView.js';
import {applyBlades,bladeDefinition} from './blades.js';
import {applySquadArmor,recoverableArmor,armorTag,armorGear} from './squadArmor.js';
import {REPAIR_SHOPS} from './equipmentMaintenance.js';
import {openRepairDialog} from './repairDialog.js';
import {mountCrewPurses} from './crewPurse.js';
import {damageFigure,slotCondition} from './weaponConditionEffects.js';
import {mountSitePhotos,sitePhoto} from './siteArt.js';
import {renderNewFaces} from './newFaces.js';
import {arrivalScene,getawayScene} from './vanScenes.js';
import {playVanScene} from './vanSceneView.js';
import {blame,clockTime,readEditions,today,pressDay,foldPaper,papersIn,keepLastNight,lastNight,readLastNight,streetWitnesses,witnessBark,dailyEditions,pressEdition} from './lastNight.js';
import {openNewspaper,openPressDrawer} from './newspaper.js';
import './debriefSheet.css';
import {renderServiceFile} from './serviceFile.js';
import {ARMOR_REPLIES,createArmorPicker} from './armorPicker.js';
import {confirmUnarmed} from './unarmedDialog.js';
import {borderStop,stopChance} from './borderStop.js';
import {meetPatrol} from './borderStopDialog.js';
import {papersButton} from './papersButton.js';
import {papersWorn} from './passports.js';
import {heatIn,heatLevel,normalizeHeat} from './heat.js';
import {rideHome} from './homewardDialog.js';
import {openFrameScene} from './frameDialog.js';
import {GANGS,gunOwner} from './framing.js';
import {openRaid} from './raidDialog.js';
import {openHunt} from './huntDialog.js';
import {captiveAwake,captiveMark,captiveNotice} from './captive.js';
import {huntFacts} from './bounty.js';
import {openTravel,openedCrate} from './travelDialog.js';
import {renderWhereabouts} from './whereabouts.js';
import {HOME_ZONE,MOTELS,ZONES} from './travel.js';
import {assetUrl as artUrl} from './assetUrl.js';
import {patrolsLate} from './ferran.js';
import {looseEnd} from './looseEnds.js';
import {drawLooseEnd,openLooseEnd} from './looseEndView.js';
import {bossGunBark,bossGunCarrier} from './bossGun.js';
import {createInitiativeStrip,stripEntries} from './initiativeStrip.js';
import {createBriefingView} from './briefingView.js';
import {mountKnownMap} from './knownMapDialog.js';
import {captureDeployment,restoreFiniteDeployment,readDeployment,writeDeployment,prepareStarterDeployment,applyReservedIdentification} from './deploymentLoadout.js';
import {operativeState,doorLabel,skillBenefit,operativeSpecialization,detectionStatus,statusSegments,renderStatusSegments} from './hud.js';
import {createReachField,paintReach} from './reachField.js';
import {readoutSegments,renderReadout} from './moveReadout.js';
import {missionReport,bestScore,missionReportTitle,missionReportSummary,missionReportAdvice,operativeContributions,intelRecordKey,missionScoreBreakdown,missionRankExplanation,reportOperativeCondition,reportRescueStatus} from './report.js';
import {fieldCompanionRemark} from './fieldCompanionRemark.js';
import {promotionPreviewLabel} from './promotionPreview.js';
import {renderAttributeTraining} from './attributeTrainingView.js';
import {serviceIdentity as attributeServiceIdentity} from './operativeIdentity.js';
import {campaignServiceIdentity,operativeCallsign} from './campaignIdentity.js';
import {openTraitPicker} from './traitPicker.js';
import './traitPicker.css';
import {markPractised,startWithTraits,readCareer,writeCareer,spendCareerXp,applyMission,applyCareer,operativeCareer,rankFor,serviceDecorations,SERVICE_DECORATIONS,difficultyServiceSummary} from './career.js';
import {companyPairSummary,companyPairLabel} from './companyPairHistory.js';
import {commitSettledCareer} from './settledCareer.js';
import {SKILLS,maxHealth,skillsFromTotals} from './skills.js';
import {sensorAngle} from './security.js';
import {WATCH,rememberedWatches,watchReach,watching} from './rivalWatch.js';
import {watchStyle,drawVisionFan,guardVisionStyle,sensorVisionStyle} from './visionVisual.js';
import {applyFieldAtmosphere,ROOM_LABEL_STYLE,ROOM_LABEL_ALPHA} from './fieldAtmosphere.js';
import {createFieldBanner,bannerState,bannerEvent} from './fieldBanner.js';
import {smokeClippedGeometry} from './smokeVision.js';
import {drawAgentRoute} from './routeVisual.js';
import {operativeVisual,drawOperativeSelection,FEET,nameplateScale,fieldOperativeLabel,NAMEPLATE_STYLE,nameplatePlacement} from './operativeVisual.js';
import {squadObservesGuard,observedGuards,guardSightAtDestination,cameraSightAtDestination,routeSightRisk,publicMovePreview} from './guardKnowledge.js';
import {rememberTerrain,terrainMap} from './explorationMemory.js';
import {casingNote} from './ballisticEvidence.js';
import {contractCache} from './contractCache.js';
import {makePacer,paceGame,wakeOnInput} from './calmFrames.js';
import {contextObjectAt} from './contextObject.js';
import {contextAffordance,drawContextAffordance} from './contextAffordance.js';
import {contextDeviceOrder} from './contextDeviceOrder.js';
import {contextVentOrder} from './contextVentOrder.js';
import {mountMobileRadial} from './mobileRadial.js';
import {makeCamera,canvasPoint} from './camera.js';
import {NO_INSETS,fieldInsets,followX,followY,mapContent,openingView} from './openingView.js';
import {tacticalRoomBounds,beginRoomTransition,stepRoomTransition} from './roomCamera.js';
import {combatRoomFrame,makeCombatCamera} from './combatCamera.js';
import {combatShadeBands,stepShadeOpacity} from './combatShade.js';
import {offscreenAlly} from './offscreenAlly.js';
import {bakeEnvironment,floorKind} from './environment.js';
import {mountHideoutHalo} from './hideoutHalo.js';
import {mountHideoutLife} from './hideoutLife.js';
import './hideoutLife.css';
import './hideoutHalo.css';
import {addPaintedSet,preloadPaintedSet} from './paintedSets.js';
import {FACE,raiseScene} from './raisedView.js';
import {doorStyle} from './wallStyles.js';
import {preloadEnvironmentAtlas} from './environmentAtlas.js';
import {drawInterior,roomLabels} from './interior.js';
import {SCENARIOS,scenarioById,BLACK_ENVELOPE_ID} from './scenarios.js';
import {formatFacilityReference,formatWarehouseReference,formatLabReference,formatDatacenterReference,parseProceduralReference,DEFAULT_FACILITY_VERSION} from './facilityCatalog.js';
import {drawDoor,refreshBeacon,ambientPulse,drawBodySearchMarker,knownObjectiveLabels} from './sceneryFx.js';
import {drawSecurityHardware} from './securityArt.js';
import {drawVentHatch,ventEndpointRole} from './ventArt.js';
import {DEFAULT_SPRITE_BASE,loadPremium,loadObstacles,OBSTACLE_FRAMES,actorPose,actorKey,fitFrame,atlasFrame,applyActorFrame} from './sprites.js';
import {furnitureVariant,loadFurnitureArt} from './furnitureVariants.js';
import {createHeldWeapons,heldInMotion,heldWeapon} from './heldWeapon.js';
import {loadDirectionalIdle,directionalIdlePose,crewGuardPose,crewFigure,crewLook} from './directionalIdle.js';
import {createGaits} from './gaitSheet.js';
import {makePostures} from './crewMotion.js';
import {setAsideRounds} from './roundPool.js';
import {caliberImage} from './caliberGuide.js';
import {mountRackDisplayArt,rackVisualIdentity} from './rackWeaponArt.js';
import './fieldKit.css';
import {dressFigure,renderBelongings,renderFieldGun,sharedBelongings} from './fieldKit.js';
import {fieldArtTurn} from './fieldArtTurn.js';
import {loadSquadArt,squadPose,squadWeapon,squadArtKey,portraitUrl} from './squadArt.js';
import {loadDirectionalWalk,directionalWalkPose} from './directionalWalk.js';
import {loadDirectionalAim,directionalAimPose,weaponPoseClass} from './directionalAim.js';
import {encounterTier,encounterSeed} from './encounterTier.js';
import {HOME,jobSite} from './worldMap.js';
import {withRegion} from './localGuns.js';
import {setPoliceForce} from './policeForce.js';
import {drawCompanyPlate,drawCall} from './companyPlate.js';
import './companyPlate.css';
import {mountLoadingCurtains} from './loadingCurtain.js';
import './loadingCurtain.css';
import {siteCivilians,pocketedCash,pocketedValuables} from './civilians.js';
import {rivalLabel} from './enemyRanks.js';
import {rivalLow} from './rivalStance.js';
import {rousedRival} from './rivalMotion.js';
import {coverLabel,drawCoverShield,bracedAngle} from './coverSpot.js';
import {createBrokerMarket} from './brokerMarketView.js';
import {BROKERS,brokerById,brokerIn,newBrokers} from './brokers.js';
import {FACE_WORDS,hunterNotice,faceById,faceLine,facesTonight,plantFace} from './oldFaces.js';
import {gaitOf,paintGaitButton} from './gaitButton.js';
import {GLOVES,applyGloves,glovesOdd} from './gloves.js';
import {MASK,applyMasks,masksLeft,masksWorn,normalizeMasks} from './balaclava.js';
import {SUPPLIES,SUPPLY_IDS,applySupplies,normalizeSupplies,suppliesLeft} from './fieldSupplies.js';
import {gameNow,jobHours,startedAt,wallClock} from './gameClock.js';
import {drawerCash,drawerValuables,findPops,takenPops} from './rummage.js';
import {DOZE_SIGHT,nightTonight,plantNight} from './nightEvents.js';
import {breakLabel,breakSight,chatLine,onBreak,plantBreaks} from './guardBreaks.js';
import {drawBreak} from './guardBreakView.js';
import {resolveLevel} from './levels.js';
import {drawWeather,lightningAt,makePrints,makeWeatherAudio,paintGround,skyTiles,softField} from './fieldWeather.js';
import {isSuppressor} from './accessoryCatalog.js';
import {burningLamps,drawBurst,drawShadows,flashOf,shadowsOf} from './nightLight.js';
import {SKY_LINES} from './weather.js';
import {jobSky} from './localSky.js';
import {HEIST_LABELS,heistsAt,heistStatus,plantHeists} from './heist.js';
import './heist.css';
import './brokerMarket.css';
import './jobDesk.css';
import './jobLaptop.css';
import './commsDesk.css';
import {mountFieldGuide,mountQuietHelp} from './quietHelp.js';
import './quietHelp.css';
import './fieldKeys.css';
import {guardRoomArt,guardFonts} from './artRetry.js';
import stencilFont from './fonts/saira-stencil-one.woff2?url';
import markerFont from './fonts/permanent-marker.woff2?url';
guardRoomArt();mountQuietHelp();mountFieldGuide();guardFonts({'Depot Stencil':stencilFont,'Depot Marker':markerFont});
import {squares} from './aimTargetReadout.js';
import {coverMeLabel,guardPinned} from './coverMe.js';
import {canBeFinished} from './casualties.js';
import {oddsText,brawlText} from './melee.js';
import {isBrute} from './companyFame.js';
import {crewWording} from './crewWording.js';
import {freeOperationLock,freeOperationLockLabel} from './scenarioAccess.js';
import {takeLaunchParams,launchUrl,rememberLaunch,goToUrl,navigateWithParams,launchSource} from './launchParams.js';
import {manualSaves,saveManualSlot,loadManualSlot} from './manualSaveSlots.js';
import {mountMainMenu,mainMenuSummary,shouldShowMainMenu,skipMainMenuOnce,keepPlaying,FRESH_START_KEY,MAIN_MENU_ART} from './mainMenu.js';
let refreshBbs=()=>{};
// Interface copy names the crew actually deployed against (see crewWording).
function crew(text){return crewWording(text,sim?.state?.guards);}
const S=48;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const frameClock=makeFrameClock(),combatFx=makeCombatFx(),blowFx=makeCombatFx();
const frameDiagnostics=makeFrameDiagnostics();
function publishFrameDiagnostics(value){if(value)el('game').dataset.frameStats=JSON.stringify(value);}
document.addEventListener('visibilitychange',()=>{frameClock.reset(performance.now());publishFrameDiagnostics(frameDiagnostics.suspend());});
const spriteBase=import.meta.env.VITE_SPRITE_BASE||DEFAULT_SPRITE_BASE;
const idleSheets=new Set(),walkSheets=new Set(),aimSheets=new Set();
const directionalHeading=makeDirectionalHeading();
let fieldArt=()=>{};
let ensureWalkArt=()=>{},ensureIdleArt=()=>{},ensureAimArt=()=>{},ensureSquadArt=()=>{};
const heldWeapons=createHeldWeapons(),squadSheets=new Set();
let obstaclesReady=false,furnitureReady=false,premiumScene,loadedSheets=new Set(),actorSprites=new Map(),propSprites=new Map(),actorMotion=makeActorMotion(),actionFeedback=makeActionFeedback();

const launchParams=takeLaunchParams();
const startupGreet=shouldShowMainMenu(launchSource(),sessionStorage);
// Keep the saved launch identity until the player chooses Continue on a new tab.
let titleResume=null;
if(startupGreet&&launchSource()==='fresh'&&!launchParams.size){
 try{
  const saved=JSON.parse(gameStorage()?.getItem('tactical-shadowops.mission.v1')??'null');
  if(saved?.mode==='turns'&&typeof saved.scenario==='string'&&saved.sim?.state){
   titleResume=new URLSearchParams({scenario:saved.scenario});
   if(saved.code)titleResume.set('op',String(saved.code));
   if(saved.extraction==='alternate')titleResume.set('ex','alt');
   if(saved.security==='reinforced')titleResume.set('sec','high');
   if(Number.isInteger(saved.campaignStage)){titleResume.set('campaign',CAMPAIGN_ID);titleResume.set('stage',String(saved.campaignStage));}
   if(saved.followupId)titleResume.set('followup',saved.followupId);
   if(saved.sideJobId)titleResume.set('sidejob',saved.sideJobId);
   if(saved.sideJobTerms)titleResume.set('sidejob_terms',saved.sideJobTerms);
  }
 }catch{}
}
const scenario=scenarioById(launchParams.get('scenario')),fixedScenario=!scenario.seeded;
let opCode=fixedScenario?CLASSIC:parseOperationCode(launchParams.get('op'))??CLASSIC;
let extraction=opCode!==CLASSIC&&launchParams.get('ex')==='alt'?'alternate':'standard';
let security=opCode!==CLASSIC&&launchParams.get('sec')==='high'?'reinforced':'standard';
let difficulty=normalizeDifficulty(launchParams.get('difficulty'));
const deploymentStorage=()=>gameStorage();
// Local service records for now; career.js keeps storage behind read/write so a remote backend can replace it.
const withdrawalRecovery=recoverWithdrawalTransaction(deploymentStorage());
let career=readCareer(deploymentStorage());
const loadedRoster=withdrawalRecovery.ok?readRoster(deploymentStorage()):null;
let contractRecord=readContractRecord(deploymentStorage());
const campaignParams=launchParams,campaignStage=resolveCampaignStage(campaignParams.get('campaign'),campaignParams.get('stage'),scenario.id);
let campaignRecord=readCampaign(deploymentStorage()),campaignMedkitRecipient='auto';
const followupId=campaignStage===null?resolveCampaignFollowup(campaignRecord,campaignParams.get('followup'),scenario.id):null;
const sideSelection=resolveSideJobSelection(campaignParams,scenario.id,SIDE_JOBS),sideJob=(()=>{try{return asTold(sideSelection.job,readEconomy(deploymentStorage()).settled);}catch{return sideSelection.job;}})();
const sideTerms=sideSelection.terms??'standard';
// No contract, campaign stage or follow-up: the squad picked this site itself.
const freeOperation=!sideSelection.requested&&campaignStage===null&&!followupId;
const currentScenarioLock=wallet=>freeOperation?freeOperationLock(scenario.id,wallet?.mercenary?.reputation??0):null;
const sideJobAllowed=wallet=>{
 if(wallet.mercenary?.active)return false;
 const advance=wallet.mercenaryFinance?.advance;
 if(advance&&(advance.run!==null||sideJob?.id!==advance.id||sideTerms!=='standard'))return false;
 return !sideSelection.requested||!!sideJob&&!!sideJobQuote(wallet,sideJob.id,sideTerms);
};
const refreshPreparationCareer=m=>applyPreparationCareer(m,career,{campaignRecord,campaignStage,mercenaryWallet:sideJob?readEconomy(deploymentStorage()):null});
// Reputation is read when the mission is built; a saved snapshot keeps its own guards.
const missionEncounter=()=>{let wallet=null;try{wallet=readEconomy(deploymentStorage());}catch{}const local=tier=>campaignStage===null&&!followupId?withRegion(tier,jobSite(sideJob??{scenario:scenario.id})):tier;return {encounterTier:local(encounterTier({scenario:scenario.id,campaignStage,followup:followupId,sideJob,reputation:wallet?.mercenary?.reputation??0})),encounterSeed:encounterSeed(scenario.id,opCode,wallet?.issued??0),civilians:campaignStage===null&&!followupId?siteCivilians(scenario.id,{carrier:sideJob?.intelCarrier===true,seed:encounterSeed(scenario.id,opCode,wallet?.issued??0)}):[]};};
// The uniforms that answer belong to the town of the job.
setPoliceForce(jobSite(sideJob??{scenario:scenario.id})?.city);
// Contacts' tips count on any job at that place, never inside the campaign.
const missionHeists=wallet=>campaignStage===null&&!followupId?heistsAt(wallet,scenario.id):[];
const heistMark=g=>{const st=heistStatus(g,squadObservesGuard(sim,g));return st&&brokerById(g.heist.broker).name+' · '+weaponDefinition(g.heist.model).name+' · '+HEIST_LABELS[st];};
// Nobody posts extra muscle against a crew nobody has heard of.
const NAMED=8,unheardOf=()=>!!sideJob&&(readEconomy(deploymentStorage()).mercenary?.reputation??0)<NAMED;
const createMission=(legacyGang=unheardOf())=>{const m=scenario.make({mode:'turns',extraMelee:!legacyGang,code:opCode,extraction,security,rescue:sideJob?.rescue,plan:sideJob?.plan,patrolsLate:patrolsLate(sideJob),contractRequiresIntel:sideJob?.requiresIntel===true,...missionEncounter()});m.rough=wantsHarm(sideJob);m.contractIntel=sideJob?.requiresIntel===true;prepareStarterDeployment(m);if(betranReconMatches(readEconomy(deploymentStorage()),sideJob))m.state.betranRecon=true;if(sideJob){const w=readEconomy(deploymentStorage());m.state.contractCache=contractCache(sideJob,w.settled+1,w.mercenary?.reputation??0);}if(bindRosterToMission(m,loadedRoster)){refreshPreparationCareer(m);}m.state.difficulty=difficulty;return m;};
const pacer=makePacer();
let briefing=true,selectingMission=!sideSelection.requested&&campaignStage===null&&!followupId,economyRun=null;
let fieldWeaponIdentities=null;
let smokeGfx,sim=createMission(),gfx,overlay,beacon,interior,lastEvent=0,audio,appendMode=false,lastStatus="",lastDoorEvent=0,lastWarningEvent=0,visualTime=0,pulses=[],labels=[],lastShot=0,reported=false,angles=new WeakMap();
// Survive a page reload (Ctrl+R): a deployed mission is saved locally and
// resumed when the URL still names the same scenario and operation.
const SAVE_KEY='tactical-shadowops.mission.v1';let replacingSave=false,abandoning=false,legacyRealtimeBlocked=false,legacyRealtimeArchived=false,personnelResumeBlocked=false;
function writeSave(){const st=deploymentStorage();if(replacingSave||titleResume&&briefing||!st||!loadedRoster||legacyRealtimeBlocked||personnelResumeBlocked||hasPendingWithdrawal(st))return;try{const wallet=readEconomy(st),active=wallet.mercenary?.active;
 const bound=Object.hasOwn(wallet,'personnelDeployment');
 if(bound&&(abandoning||briefing||sim.state.phase!=='active'||!deploymentSelectionMatchesMission(wallet.personnelDeployment,economyRun,sim.state.agents)))return;
 if(active&&(abandoning||briefing||sim.state.phase!=='active'||economyRun!==active.run))return;
 if(abandoning||briefing||sim.state.phase!=='active'){st.removeItem(SAVE_KEY);return;}st.setItem(SAVE_KEY,JSON.stringify({scenario:scenario.id,code:opCode,extraction,security,difficulty,campaignStage,followupId,...(sideJob?{sideJobId:sideJob.id,...(sideTerms!=='standard'?{sideJobTerms:sideTerms}:{})}:{}),economyRun,...(bound?{personnelBound:true}:{}),mode:sim.state.mode,sim:sim.snapshot()}));}catch{}}
{let saved=null,raw=null;try{raw=deploymentStorage()?.getItem(SAVE_KEY);saved=JSON.parse(raw||'null');}catch{}
 if(isLegacyRealtimeSave(saved)){legacyRealtimeArchived=archiveLegacyRealtime(deploymentStorage(),SAVE_KEY,raw);legacyRealtimeBlocked=!legacyRealtimeArchived;saved=null;}
 const wallet=readEconomy(deploymentStorage());
 personnelResumeBlocked=saved?.personnelBound===true||Object.hasOwn(wallet,'personnelDeployment');
 if(loadedRoster&&saved&&saved.scenario===scenario.id&&saved.code===opCode&&(saved.campaignStage??null)===campaignStage&&(saved.followupId??null)===followupId&&sideJobSaveMatches(saved,sideSelection,readEconomy(deploymentStorage()))){
  extraction=saved.extraction==='alternate'?'alternate':'standard';security=saved.security==='reinforced'?'reinforced':'standard';
  difficulty=normalizeDifficulty(saved.difficulty??saved.sim?.state?.difficulty);
  const resumed=createMission(!saved.sim?.state?.extraMeleeCount);
  if(restoreIssuedPersonnelMission(resumed,saved,wallet)){personnelResumeBlocked=false;economyRun=Number.isSafeInteger(saved.economyRun)?saved.economyRun:null;fieldWeaponIdentities=captureFieldWeaponIdentities(wallet,economyRun);sim=resumed;sim.state.difficulty=difficulty;briefing=false;selectingMission=false;lastEvent=sim.state.events.length;lastDoorEvent=sim.state.doorEvents;lastWarningEvent=sim.state.warningEvents;lastShot=sim.state.shotCount;sim.state.message='Misión reanudada.';}
  else try{if(!titleResume&&!personnelResumeBlocked&&!wallet.mercenary?.active)deploymentStorage()?.removeItem(SAVE_KEY);}catch{}
 }}
const W=sim.w*S,H=sim.h*S;
let viewportW=W,viewportH=H,cameraModel=makeCamera(W,H);
let view=cameraModel.fit(),camera,drag=null,panMode=false;
const rooms=mapContent(sim.cell,sim.w,sim.h);
let panoramic=false,insets=NO_INSETS,openingFor=null,insetsAt=-Infinity;
document.documentElement.style.setProperty('--map-ratio',String(sim.w/sim.h));
addEventListener('pagehide',writeSave);addEventListener('beforeunload',writeSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)writeSave();});setInterval(writeSave,2000);
const el=id=>document.getElementById(id);
if(legacyRealtimeBlocked||legacyRealtimeArchived){const notice=document.createElement('p');notice.className='briefing-note';notice.setAttribute('role','status');notice.textContent=legacyRealtimeBlocked?'No se pudo archivar la misión antigua en tiempo real. Se conserva sin modificar; no se puede desplegar hasta resolver el almacenamiento.':'Misión antigua en tiempo real archivada. El combate ahora es exclusivamente por turnos.';el('open-briefing').before(notice);}

const audioStorage=deploymentStorage();
let audioLevels=readAudioPreferences(audioStorage),effectsBus=null,effectsOwner=null;
const musicOn=()=>audioChannelEnabled(audioLevels,'music'),effectsOn=()=>audioChannelEnabled(audioLevels,'effects');
const musicLevel=()=>audioLevels.music/100,effectsLevel=()=>audioLevels.effects/100;
function effectsOutput(context){if(effectsOwner!==context){effectsOwner=context;effectsBus=context.createGain();effectsBus.gain.value=effectsOn()?1:0;effectsBus.connect(context.destination);}return effectsBus;}
function saveAudioPreferences(){writeAudioPreferences(audioStorage,audioLevels);if(effectsBus)effectsBus.gain.setTargetAtTime(effectsOn()?1:0,effectsOwner.currentTime,.015);silenceWhenMuted();}
// With every channel off, suspend the context: an open but silent stream keeps
// some sound cards awake and their amplifier hum audible.
function silenceWhenMuted(){if(!musicOn()&&!effectsOn()&&audio?.state==='running')audio.suspend().catch(()=>{});}
el('sound-enabled').checked=audioLevels.masterEnabled;
for(const kind of ['music','effects']){
 const slider=el(kind+'-volume'),output=el(kind+'-volume-output'),mute=el(kind+'-muted');slider.value=String(audioLevels[kind]);output.value=audioLevels[kind]+'%';mute.checked=audioLevels[kind+'Muted'];
 slider.addEventListener('input',()=>{const wasSilent=!musicOn()&&!effectsOn();audioLevels[kind]=Number(slider.value);output.value=audioLevels[kind]+'%';saveAudioPreferences();if(wasSilent)unlockSound(true);});
 mute.addEventListener('change',()=>{audioLevels[kind+'Muted']=mute.checked;saveAudioPreferences();unlockSound();});
}
function unlockSound(forceResume=false){if(sessionLocked())return;if(!musicOn()&&!effectsOn())return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(forceResume===true||audio.state!=='running')audio.resume().catch(()=>{});if(effectsOn()){shotAudio.preload(audio);fieldAudio.preload(audio);}}catch{}}
let resumeSessionAudio=false;
document.addEventListener('tactical-session-state',()=>{
 frameClock.reset(performance.now());
 if(sessionLocked()){
  if(audio?.state==='running'){resumeSessionAudio=true;audio.suspend().catch(()=>{});}
 }else if(resumeSessionAudio){
  resumeSessionAudio=false;unlockSound();
 }
});
document.addEventListener('pointerdown',unlockSound,{passive:true,capture:true});document.addEventListener('keydown',unlockSound);
el('sound-enabled').addEventListener('change',()=>{audioLevels.masterEnabled=el('sound-enabled').checked;saveAudioPreferences();unlockSound();});
// Explicit state avoids coupling a layout transition to selector evaluation timing.
// Desktop uses the immersive battlefield (whole board always on screen, see
// tactical.css); the stacked header remains for narrow and touch layouts.
document.body.dataset.layout='wide';
const desktopHudMedia=matchMedia('(min-width:1000px) and (pointer:fine)');
const desktopHudToggle=el('desktop-hud-toggle');
function setDesktopHud(hidden){
 const active=Boolean(hidden&&desktopHudMedia.matches);
 document.body.dataset.desktopHud=active?'hidden':'visible';
 desktopHudToggle.setAttribute('aria-pressed',String(active));
 desktopHudToggle.querySelector('span').textContent=active?'Mostrar HUD':'Vista inmersiva';
 desktopHudToggle.title=active?'Mostrar HUD (M)':'Vista inmersiva (M)';
 desktopHudToggle.setAttribute('aria-label',active?'Mostrar HUD':'Vista inmersiva');
}
// Presentation belongs to the tab, not the save or the account.
const desktopHudKey='tactical-shadowops.desktop-hud.v1';
// New desktop tabs start map-first; an explicit full-HUD choice still wins.
let desktopHudPreferred=true;
try{desktopHudPreferred=sessionStorage.getItem(desktopHudKey)!=='visible';}catch{}
function toggleDesktopHud(){
 if(!desktopHudMedia.matches)return;
 desktopHudPreferred=document.body.dataset.desktopHud!=='hidden';
 setDesktopHud(desktopHudPreferred);
 try{sessionStorage.setItem(desktopHudKey,desktopHudPreferred?'hidden':'visible');}catch{}
}
setDesktopHud(desktopHudPreferred);
desktopHudToggle.addEventListener('click',()=>{if(!briefing&&!sessionLocked())toggleDesktopHud();});
desktopHudMedia.addEventListener('change',()=>setDesktopHud(desktopHudPreferred));
const focusGame=()=>{if(!briefing)el('game').focus({preventScroll:true});};
let initialStandby=sim.state.mode==='realtime';
// Cache founder art by identity, not by the seat currently on screen.
const founderPortraits=['Vega','Echo'].map(name=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=112;canvas.id='founder-'+name;return canvas;
});
function publishOperativePortrait(i,kind){
 const portrait=founderPortraits[i];
 portrait.dataset.portraitArt=kind;
 syncFieldPortraits();
 paintDockAvatar(el(['hub-vega','hub-echo'][i]),portrait);
 refreshBriefingCrew();
 if(el('operative-dossier').open)updateDossier();
 refreshReportPortraits();
}
function refreshReportPortraits(){
 if(!el('report').hidden)for(const [seat,agent] of sim.state.agents.entries()){
  for(const target of [el('report-portrait-'+seat),document.querySelector('.report-night-photo[data-seat="'+seat+'"]')])if(target)renderReportPortrait(target,agent);
 }
}
function portraitCopy(agent,size=112){
 const source=founderPortrait(agent);if(!source)return null;
 // Large prints come from the photo itself; the small canvas is its thumbnail.
 const photo=source.photo??source,w=photo.naturalWidth||photo.width,h=photo.naturalHeight||photo.height,side=Math.min(w,h);
 const copy=document.createElement('canvas');copy.width=copy.height=size;copy.dataset.portraitArt=source.dataset.portraitArt;copy.getContext('2d')?.drawImage(photo,(w-side)/2,(h-side)/2,side,side,0,0,size,size);return copy;
}
// The preparation files show whoever takes each seat, not the seat itself.
let loadedRounds=[];
function refreshBriefingCrew(){
 {const line=el('briefing-demands'),text=extraDemands(sideJob);line.hidden=!text;if(line.textContent!==text)line.textContent=text;}
 renderSheetCrew(el('sheet-crew'),sim.state.agents,{loaded:loadedRounds,portrait:founderPortrait,open:()=>el('briefing-prepare').click()});
 sim.state.agents.forEach((agent,i)=>{
  const card=el('briefing-'+i),badge=card?.querySelector('.op-badge'),title=card?.querySelector('.op-head strong');if(!badge||!title)return;
  const name=operativeCallsign(agent),source=founderPortrait(agent),shown=name+'|'+(source?.dataset.portraitArt??'');
  if(badge.dataset.shown===shown)return;badge.dataset.shown=shown;title.textContent=name;
  const preview=document.createElement('canvas'),ctx=preview.getContext('2d');preview.width=preview.height=112;
  if(source&&ctx){ctx.drawImage(source,0,0);preview.dataset.portraitArt=source.dataset.portraitArt;badge.replaceChildren(preview);}else badge.textContent=name[0];
 });
}
// Hired mercenaries bring their own photo, fetched the first time they serve.
const hiredPortraits=new Map();
function hiredPortrait(key){
 if(hiredPortraits.has(key)){const canvas=hiredPortraits.get(key);return canvas.dataset.portraitArt?canvas:null;}
 const canvas=document.createElement('canvas'),image=new Image();canvas.width=canvas.height=112;canvas.id='hired-'+key;hiredPortraits.set(key,canvas);
 image.onload=()=>{canvas.getContext('2d')?.drawImage(image,0,0,112,112);canvas.photo=image;canvas.dataset.portraitArt='illustrated';syncFieldPortraits();refreshBriefingCrew();refreshReportPortraits();if(el('operative-dossier').open)updateDossier();if(el('squad-stock').open)refreshMaintenanceStock();};
 image.src=portraitUrl(key);return null;
}
function founderPortrait(agent){
 const key=squadArtKey(agent);if(portraitUrl(key))return hiredPortrait(key);
 const index=['Vega','Echo'].indexOf(campaignServiceIdentity(agent));
 const source=founderPortraits[index];
 return source?.dataset.portraitArt?source:null;
}
// A squad member taking real damage shakes the camera a little (not under
// reduced motion) and pulses the field edge red.
let pops=[];
// Words on the field stop growing once the camera is close.
const wordScale=()=>1/Math.max(1,(view?.zoom??1)/1.8)**.7;
const scars=new WeakMap();
function drawScars(){
 for(const m of scars.get(sim)??[]){
  const x=m.x*S,y=m.y*S;if(m.kind==='drop'){gfx.fillStyle(STAIN.color,.8);gfx.fillCircle(x,y,m.r);continue;}
  gfx.fillStyle(0xc9c2b2,.5);gfx.fillCircle(x-.5,y-.6,m.r+1.1);gfx.fillStyle(0x0c0e10,.95);gfx.fillCircle(x,y,m.r);
 }
}
function popDamage(fresh){
 if(fresh?.length)scars.set(sim,keepScars(scars.get(sim)??[],scarsOf(fresh,(x,y)=>builtCell(sim)(Math.floor(x),Math.floor(y))==='#')));
 if(!premiumScene)return;
 for(const pop of stackPops([...damagePops(fresh,visualTime),...missPops(fresh,visualTime,shot=>shot.targetKind==='rescue'?sim.state.rescue:(shot.hostile?sim.state.agents:sim.state.guards)[shot.targetIndex])],pops))pops.push({...pop,node:premiumScene.add.text(0,0,pop.text,{fontFamily:'Depot Stencil,Impact,sans-serif',fontSize:pop.critical?'19px':pop.miss?'12px':'15px',color:pop.miss?'#c9cfca':pop.critical?'#ffd84d':pop.hostile?'#ff9a86':'#fff1cf',stroke:'#120c08',strokeThickness:4}).setOrigin(0,.5).setDepth(7).setAlpha(0)});
 while(pops.length>12)pops.shift().node.destroy();
}
function movePops(){
 popFinds();const near=wordScale();
 pops=pops.filter(pop=>{const f=popFrame(pop,visualTime,reducedMotion.matches);if(f.done){pop.node.destroy();return false;}pop.node.setPosition(pop.x*S+24,pop.y*S+14-f.rise).setAlpha(f.alpha).setScale(f.scale*near);return true;});
}
// What came out of a drawer comes up from it.
let openDrawers=null,drawerSim=null;
function popFinds(){
 const write=find=>pops.push({...find,node:premiumScene.add.text(0,0,find.text,{fontFamily:'Depot Stencil,Impact,sans-serif',fontSize:'15px',color:find.color,stroke:'#120c08',strokeThickness:4}).setOrigin(.5,.5).setDepth(7).setAlpha(0)});
 const taken=sim.takeFinds?.()??[];if(premiumScene&&!briefing)for(const t of taken){
  // By the upper wall the list starts lower, or its last lines would rise out of sight.
  const lines=takenPops(t,visualTime),near=1/Math.max(.1,camera.zoom),short=camera.worldView.y+58*near-(lines[0].y*S-18-17*(lines.length-1));
  for(const l of lines)write(short>0?{...l,y:l.y+short/S}:l);
 }
 const list=sim.state.drawers;if(!premiumScene||briefing||!list){openDrawers=null;return;}
 const open=list.map(d=>!!d.open);if(drawerSim!==sim||!openDrawers||openDrawers.length!==open.length){drawerSim=sim;openDrawers=open;return;}
 const now=open.map((o,i)=>o&&!openDrawers[i]?list[i]:null).filter(Boolean);openDrawers=open;
 for(const d of now.slice(0,2))findPops(d,visualTime).forEach(write);
}
// What weighs on each of them, rising over their heads (risingConditions.js).
const rises=makeRises(),riseNodes=new Map();
function moveRises(){
 const s=sim.state,on=!!premiumScene&&!briefing&&s.phase==='active';if(!on)rises.reset();else rises.watch(s.agents,sim.aimCosts,visualTime);
 const shown=new Set();
 if(!lean)for(const f of rises.frame(visualTime,reducedMotion.matches)){
  shown.add(f.rise);let node=riseNodes.get(f.rise);
  if(!node){node=premiumScene.add.text(0,0,f.rise.text,{fontFamily:'Depot Stencil,Impact,sans-serif',fontSize:'14px',color:'#ffb27a',stroke:'#120c08',strokeThickness:4}).setOrigin(.5,1).setDepth(8);riseNodes.set(f.rise,node);}
  const view=camera.worldView,px=el('game').clientWidth/view.width,spot=riseSpot({x:(f.rise.agent.x*S-view.x)*px,y:(f.rise.agent.y*S-view.y)*px,up:f.up,width:node.width*px,zoom:px,viewWidth:el('game').clientWidth});
  node.setPosition(view.x+spot.x/px,view.y+spot.y/px).setAlpha(f.alpha).setScale(f.scale/Math.max(1,px)**.6);
 }
 for(const [rise,node] of riseNodes)if(!shown.has(rise)){node.destroy();riseNodes.delete(rise);}
}
function feelSquadHits(fresh){
 const k=squadHitSeverity(fresh);if(!k||briefing)return;
 if(!reducedMotion.matches)camera?.shake(110+90*k,.0018+.0032*k);
 const field=el('game');field.classList.remove('squad-hit');void field.offsetWidth;field.style.setProperty('--hit',String(.45+.55*k));field.classList.add('squad-hit');
}
// Captions over the field when a mission is deployed and when turns change hands.
let fieldBanner=null,bannerPrevious=null,initiativeStrip=null;
// In combat order, the operatives whose moment it is; null in the usual turn.
function turnOwners(s){const b=s.turn?.order?.[s.turn.slot];return b?.side==='squad'?b.members.map(i=>operativeCallsign(s.agents[i])).join(' y '):null;}
function syncInitiative(){
 initiativeStrip??=createInitiativeStrip(el('game').parentElement,i=>{const c=el('portrait-'+i);return c&&!c.hidden?c:null;});
 initiativeStrip.update(briefing||sim.state.phase!=='active'?[]:stripEntries(sim.initiative(),sim.state,new Set(observedGuards(sim)),import.meta.env.VITE_IDLE_SPRITE_BASE));
}
function announceField(){
 fieldBanner??=createFieldBanner(el('game'));
 const s=sim.state,next=bannerState({briefing,phase:s.phase,mode:s.mode,round:s.turn?.round,stage:s.turn?.stage,who:turnOwners(s)});
 const event=bannerEvent(bannerPrevious,next,{title:scenario.title,objective:s.message});
 bannerPrevious=next;
 fieldBanner.show(event);syncInitiative();
}
function syncFieldPortraits(){
 for(const [seat,agent] of sim.state.agents.entries()){
  const local=el('portrait-'+seat),initial=el('initial-'+seat),source=founderPortrait(agent);
  local.hidden=!source;
  initial.textContent=operativeCallsign(agent)[0];initial.hidden=!!source;
  const key=source?source.id+':'+source.dataset.portraitArt:'';
  if(local.dataset.portraitSource===key)continue;
  local.dataset.portraitSource=key;
  if(source)local.dataset.portraitArt=source.dataset.portraitArt;else delete local.dataset.portraitArt;
  const ctx=local.getContext('2d');
  if(ctx){ctx.clearRect(0,0,local.width,local.height);if(source)ctx.drawImage(source,0,0);}
 }
}
function renderReportPortrait(target,agent){
 target.textContent=operativeCallsign(agent)[0];
 const source=founderPortrait(agent);
 if(!source)return;
 const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
 const ctx=canvas.getContext('2d');
 if(ctx){ctx.drawImage(source,0,0);target.replaceChildren(canvas);}
}
function updatePortraits(scene,sheets){
 for(const [i,key] of ['vega','echo'].entries()){
  if(!sheets.has(key))continue;
  const portrait=founderPortraits[i];if(portrait.dataset.portraitArt)continue;
  try{
   const source=scene.textures.get('premium-'+key).getSourceImage(),ctx=portrait.getContext('2d');if(!ctx)continue;
   const [x,y,w,h]=atlasFrame(key,'idle',source.naturalWidth||source.width,source.naturalHeight||source.height);
   const size=portrait.width,scale=(size-8)/Math.max(w,h),dw=w*scale,dh=h*scale;
   ctx.clearRect(0,0,size,size);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(source,x,y,w,h,(size-dw)/2,(size-dh)/2,dw,dh);publishOperativePortrait(i,'sprite');
  }catch{}
 }
}
var FOUNDER_PHOTOS='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/operatives/v1';
function loadOperativePortraits(){
 const base=FOUNDER_PHOTOS;
 for(const [i,key] of ['vega','echo'].entries()){
  const image=new Image();
  // Canvas readback must stay origin-clean; reject CDN responses without CORS.
  image.crossOrigin='anonymous';
  image.onload=()=>{
   image.onload=image.onerror=null;
   if(!image.naturalWidth||!image.naturalHeight)return;
   try{
    const portrait=founderPortraits[i],ctx=portrait.getContext('2d');if(!ctx)return;
    const side=Math.min(image.naturalWidth,image.naturalHeight);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,portrait.width,portrait.height);portrait.photo=image;
    publishOperativePortrait(i,'illustrated');
   }catch{}
  };
  image.onerror=()=>{image.onload=image.onerror=null;};
  image.src=base+'/'+key+'-portrait.webp';
 }
}
loadOperativePortraits();
const hoverQueue=makeHoverQueue();
let movePreview=null,destinationCover=null,destinationSight=null,destinationCamera=null,routeRisk=null,watchCross=0,attackPreview=null,previewStamp='',touchCandidate=null,previewLabel;
function setFieldCursor(value='default'){const field=el('game');if(field.dataset.cursor!==value)field.dataset.cursor=value;}
let coverHover=null,coverMeMode=false,coverMePlan=null;
let objectLabel,objectPoint=null,objectiveLabels={};
function clearPreview(){coverHover=null;delete el('move-preview').dataset.attack;civilianHover=-1;coverMePlan=null;objectPoint=null;objectLabel?.setVisible(false);hoverQueue.clear();setFieldCursor();movePreview=null;destinationCover=null;destinationSight=null;destinationCamera=null;routeRisk=null;attackPreview=null;previewStamp='';touchCandidate=null;smokeAim=null;if(previewLabel)previewLabel.setVisible(false);const node=el('move-preview');node.hidden=true;node.textContent='';}
function previewAvailable(){return !briefing&&sim.state.mode==='turns'&&sim.state.phase==='active'&&sim.state.turn.stage==='player'&&!panMode;}
function movePreviewAvailable(){return !briefing&&!panMode&&sim.canOrderMove();}
// Halt: an amber ring and a stop sign over the guard while it holds fire;
// it shoots on its next enemy turn. Alerted: a small red warning triangle
// beside the head; that guard fires as soon as it sees an operative.
// The room to hold: a dashed floor line, brighter while somebody mans it.
function drawSiegeRoom(gfx,siege){
 const {x,y,w,h}=siege.area,on=siege.started!==null&&siegeHolder(sim.state)>=0,inset=5,dash=14;
 gfx.lineStyle(3,siege.started===null?0xeacb82:on?0x7fe0b4:0xff8f6b,on?.6:.8);
 const a=x*S+inset,b=y*S+inset,c=(x+w)*S-inset,d=(y+h)*S-inset;
 for(let p=a;p<c;p+=dash*2)for(const q of [b,d])gfx.lineBetween(p,q,Math.min(c,p+dash),q);
 for(let p=b;p<d;p+=dash*2)for(const q of [a,c])gfx.lineBetween(q,p,q,Math.min(d,p+dash));
}
// The one carrying a contact's piece: a paper tag at the feet, once seen.
function drawHeistMark(gfx,g){
 const status=heistStatus(g,true);if(status!=='seen'&&status!=='down')return;
 const x=g.x*S,y=g.y*S+27;gfx.lineStyle(2,0xf0b64a,.9);gfx.strokeCircle(g.x*S,g.y*S,25);
 gfx.fillStyle(0xe6dab3,1);gfx.fillRect(x-11,y,22,12);gfx.fillStyle(0x8c2a16,1);gfx.fillRect(x-7,y+3,12,3);gfx.fillRect(x-7,y+5,4,5);
}
// The man in the photograph: four corners around him, once seen.
function drawPlanMark(gfx,g){
 const x=g.x*S,y=g.y*S,r=27,c=10;gfx.lineStyle(3,g.hp>0?0xff8f6b:0x9aa39a,.95);
 for(const u of [-1,1])for(const v of [-1,1]){gfx.lineBetween(x+u*r,y+v*r,x+u*(r-c),y+v*r);gfx.lineBetween(x+u*r,y+v*r,x+u*r,y+v*(r-c));}
}
function drawGuardThreat(gfx,g){
 const threat=guardThreatState(g),x=g.x*S,y=g.y*S;if(!threat)return;
 if(threat==='halt'){
  gfx.lineStyle(2,0xffc46b,.95);gfx.strokeCircle(x,y,20);
  const cy=y-31,r=7,pts=Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return {x:x+r*Math.cos(a),y:cy+r*Math.sin(a)};});
  gfx.fillStyle(0xffc46b,.95);gfx.fillPoints(pts,true);gfx.lineStyle(1,0x2a1a08,.9);gfx.strokePoints(pts,true,true);
  gfx.fillStyle(0x2a1a08,.95);gfx.fillRect(x-4,cy-1,8,2);
  return;
 }
 const tx=x+15,ty=y-24;gfx.fillStyle(0xff6f5a,.95);gfx.fillTriangle(tx,ty-6,tx-5.5,ty+4,tx+5.5,ty+4);
 gfx.fillStyle(0x1a0c08,.95);gfx.fillRect(tx-.8,ty-2.5,1.6,3.6);gfx.fillRect(tx-.8,ty+2,1.6,1.3);
}
// A hovered guard shows what it carries, as well as it can be seen from here.
let reachLabel=null;
function drawGuardLook(g){
 const near=Math.min(...sim.state.agents.filter(a=>a.hp>0).map(a=>Math.hypot(a.x-g.x,a.y-g.y))),caption=[guardLook(g,near),guardIntent(g,sim.state.turn?.round??0),breakLabel(g,sim.state.turn?.round??0)].filter(Boolean).join(' · ');
 if(reachLabel&&caption)reachLabel.setText(caption).setPosition(Math.max(70,Math.min(W-70,g.x*S)),Math.min(H-18,g.y*S+24)).setVisible(true);
}
// A searching guard shows a '?' and a dashed line to the spot it is checking
// (noise, lure, body or last sighting), so players can read where it is headed.
function drawInvestigation(gfx,g,x,y){
 const c=0xe7c06a;gfx.lineStyle(2,c,.95);gfx.beginPath();gfx.arc(x,y-31,4,Math.PI*1.05,Math.PI*2.45,false);gfx.strokePath();gfx.lineBetween(x+1.5,y-27.5,x,y-25);gfx.fillStyle(c,.95);gfx.fillCircle(x,y-21,1.6);
 const t=g.lastSeen;if(!t)return;const tx=t.x*S,ty=t.y*S,d=Math.hypot(tx-x,ty-y);if(d<S*.6)return;
 gfx.lineStyle(1,c,.45);const n=Math.floor(d/10);for(let i=1;i<n;i+=2){const a=i/n,b=Math.min(1,(i+1)/n);gfx.lineBetween(x+(tx-x)*a,y+(ty-y)*a,x+(tx-x)*b,y+(ty-y)*b);}
 gfx.lineStyle(1.5,c,.7);gfx.strokeCircle(tx,ty,7);gfx.lineBetween(tx-3,ty,tx+3,ty);gfx.lineBetween(tx,ty-3,tx,ty+3);
}
// Lamp light matters for detection (sim.lightAt): outline where 'Bajo un foco'
// starts with a thin warm contour (marching squares on the light level). Baked
// once per scene; no per-frame cost.
let lampEdges=null,lampScene=null,lampKey='';
const darkTiles=new Map();
// Tiles whose lamps a breaker powers (cached per breaker).
function breakerTiles(b){const k=sim.scenario+'/'+b.id;if(!darkTiles.has(k)){const out=[];for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++)if(sim.cell(x,y)!=='#'&&b.zones.includes(floorKind(x,y,sim.level??sim.scenario)))out.push([x,y]);darkTiles.set(k,out);}return darkTiles.get(k);}
function drawLampEdges(scene){
 const g=scene.add.graphics().setDepth(-.5),step=.25,cols=Math.round(sim.w/step),rows=Math.round(sim.h/step);
 const v=[];for(let r=0;r<=rows;r++){v.push([]);for(let c=0;c<=cols;c++){const x=c*step,y=r*step,wall=sim.cell(Math.floor(Math.min(x,sim.w-.01)),Math.floor(Math.min(y,sim.h-.01)))==='#';v[r].push(wall?-.5:sim.lightAt(x,y)-.5);}}
 const lerp=(a,b)=>a/(a-b);
 // The baked pool already shows the light; the edge (crouching stops helping
 // inside it) stays as a quiet trace rather than a drawn ring.
 g.lineStyle(1,0xffd79a,.2);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const a=v[r][c],b=v[r][c+1],d=v[r+1][c],e=v[r+1][c+1],pts=[];
  if((a>=0)!==(b>=0))pts.push([c+lerp(a,b),r]);
  if((b>=0)!==(e>=0))pts.push([c+1,r+lerp(b,e)]);
  if((d>=0)!==(e>=0))pts.push([c+lerp(d,e),r+1]);
  if((a>=0)!==(d>=0))pts.push([c,r+lerp(a,d)]);
  for(let k=0;k+1<pts.length;k+=2)g.lineBetween(pts[k][0]*step*S,pts[k][1]*step*S,pts[k+1][0]*step*S,pts[k+1][1]*step*S);
 }
 return g;
}
function enemyAt(x,y){return sim.state.guards.findIndex(g=>g.hp>0&&squadObservesGuard(sim,g)&&Math.hypot(g.x-x,g.y-y)<.4);}
function hoverField(x,y,alt=false){
 if(briefing||panMode||sim.state.phase!=='active'){clearPreview();return;}
 if(lureMode){lureHover(x,y);return;}if(smokeMode){smokeHover(x,y);return;}
 if(alt&&sim.doorAt(Math.floor(x),Math.floor(y))){clearPreview();setFieldCursor(sim.canReachDoor(Math.floor(x),Math.floor(y))?'interact':'blocked');return;}
 if(rescueAtPoint(sim,x,y)){clearPreview();setFieldCursor('interact');return;}
 const actor=fieldActorTarget(sim,x,y);
 if(actor?.kind==='ally'){clearPreview();setFieldCursor('select');return;}
 if(actor?.kind==='civilian'){const plan=updateCivilianPreview(actor.index);setFieldCursor(!plan?'default':plan.ok?'interact':'blocked');return;}
 const enemy=actor?.kind==='enemy'?actor.index:-1;
 if(!(enemy>=0?previewAvailable():movePreviewAvailable())){setFieldCursor();return;}
 const cover=enemy>=0?null:sim.previewCoverAt(x,y,observedGuards(sim)),plan=cover?.ok?updatePreview(cover.x,cover.y):updatePreview(x,y);
 coverHover=cover;coverMePlan=coverMeMode&&enemy<0?sim.previewCoverMe(cover?.ok?cover.x:x,cover?.ok?cover.y:y,observedGuards(sim)):null;
 if(coverMePlan){el('move-preview').textContent=coverMeLabel(coverMePlan,sim.state.agents);setFieldCursor(coverMePlan.ok?'move':'blocked');return;}
 setFieldCursor(!plan?.ok?'blocked':enemy>=0?'attack':'move');
}
const fireMenu=el('fire-menu');
const aimView=createAimView(),aimDialog=aimView.dialog;
document.body.append(aimDialog);
aimDialog.addEventListener('close',focusGame);
// The rival exactly as drawn on the field, seen from the front.
function rivalFigure(target,down=false){
 const front=Math.PI/2,pose=crewGuardPose(target.profile?.id,front,idleSheets,{look:crewLook(sim.state.guards,target),down})??directionalIdlePose('guard',{frame:'idle',size:0},front,idleSheets,target.profile?.id);
 const frame=pose&&premiumScene?.textures.getFrame(pose.texture,pose.frame);
 return frame?figureImage(frame.source.image,{x:frame.cutX,y:frame.cutY,w:frame.cutWidth,h:frame.cutHeight}):null;
}
// The rival's own sprite on the field, cut to what is drawn of it.
function spriteArt(target){
 const sprite=actorSprites.get(target),frame=sprite?.visible?sprite.frame:null;if(!frame)return null;
 const art=figureImage(frame.source.image,{x:frame.cutX,y:frame.cutY,w:frame.cutWidth,h:frame.cutHeight});if(!art)return null;
 const kx=sprite.displayWidth/frame.realWidth,ky=sprite.displayHeight/frame.realHeight,left=sprite.x-sprite.originX*sprite.displayWidth,top=sprite.y-sprite.originY*sprite.displayHeight,x=frame.x+art.box.x*frame.cutWidth,w=art.box.w*frame.cutWidth;
 return {art,flip:sprite.flipX,key:sprite.texture.key+'|'+frame.name,box:{x:left+(sprite.flipX?frame.realWidth-x-w:x)*kx,y:top+(frame.y+art.box.y*frame.cutHeight)*ky,w:w*kx,h:art.box.h*frame.cutHeight*ky}};
}
let lean=null;
function leanOver(target,figure=LEAN.figure,hold=0){
 const drawn=camera&&spriteArt(target);if(!drawn)return null;
 const r=el('game').querySelector('canvas').getBoundingClientRect(),kx=r.width/viewportW,ky=r.height/viewportH,to=leanIn(drawn.box,{w:viewportW,h:viewportH},ky,Math.min(figure,innerHeight*.42));
 lean={home:lean?.home??view,from:view,to:to.view,at:performance.now(),until:performance.now()+hold,target,key:drawn.key};
 return {art:drawn.art,flip:drawn.flip,over:{x:r.left+to.box.x*kx,y:r.top+to.box.y*ky,w:to.box.w*kx,h:to.box.h*ky}};
}
// True while the camera belongs to the aim, going in or coming back.
function stepLean(){
 if(!lean)return false;
 // The shot is seen landing before the camera leaves him.
 if(!aimDialog.open&&lean.to!==lean.home&&(performance.now()>=(lean.until??0)||sim.state.phase!=='active'))lean={...lean,from:view,to:lean.home,at:performance.now()};
 const g=glide(lean.from,lean.to,performance.now()-lean.at,reducedMotion.matches);if(view.x!==g.view.x||view.y!==g.view.y||view.zoom!==g.view.zoom)paintView(g.view);
 el('game').dataset.combatCameraMoving=String(!g.done);
 if(g.done&&lean.to===lean.home){lean=null;return false;}
 if(aimDialog.open&&g.done){const s=actorSprites.get(lean.target),key=s?s.texture.key+'|'+s.frame.name:lean.key;if(key!==lean.key){lean.key=key;aimView.repaint(spriteArt(lean.target)?.art);}}
 return !g.done||aimDialog.open||lean.to!==lean.home;
}
// What a shot at the rival under the pointer is worth, right over him.
const tagNode=document.createElement('div');tagNode.id='target-tag';tagNode.hidden=true;tagNode.setAttribute('aria-hidden','true');
tagNode.innerHTML='<i class="tag-cover"></i><b></b><span></span><em></em><small></small><u><s></s></u>';el('game').append(tagNode);
function placeTargetTag(){
 const plan=attackPreview,target=plan&&sim.state.guards[plan.index];
 if(!target||briefing||touchPhone.matches||lean||document.querySelector('dialog[open]')||!squadObservesGuard(sim,target)){if(!tagNode.hidden)tagNode.hidden=true;return;}
 const a=sim.selection()[0],tag=targetTag(plan,{unknown:isUnidentifiedSlot(a?.loadout.slots[a.loadout.activeSlot])}),key=JSON.stringify(tag)+plan.index+(plan.strikeAp??'')+(plan.strikeChance??'');
 if(tagNode.dataset.key!==key){
  tagNode.dataset.key=key;tagNode.dataset.tone=tag.tone;tagNode.dataset.cover=tag.cover;const [,chance,line,note,melee,bar]=tagNode.children;
  chance.textContent=tag.chance;line.textContent=tag.line;melee.textContent=plan.strikeAp?'T · Derribo '+(plan.strikeChance==null?'':plan.strikeChance+' % · ')+plan.strikeAp+' AP':'';melee.hidden=!plan.strikeAp;note.textContent=plan.ok?tag.kills?'Lo tumba':'':attackBlockLabel(plan.reason);note.hidden=!note.textContent;
  bar.style.setProperty('--hp',Math.min(100,tag.hp)+'%');bar.style.setProperty('--after',Math.min(100,tag.after)+'%');
 }
 const spot=screenBox([target]),r=el('game').getBoundingClientRect(),low=spot.top-r.top<110;tagNode.hidden=false;tagNode.classList.toggle('below',low);
 tagNode.style.transform='translate(-50%,'+(low?'0':'-100%')+') translate('+Math.round(spot.x-r.left)+'px,'+Math.round((low?spot.bottom+6:spot.top-4)-r.top)+'px)';
}
// How long they have been inside, quietly, under the line of the turn.
const clockNode=document.createElement('div');clockNode.id='mission-clock';clockNode.hidden=true;clockNode.innerHTML='<b></b> desde la entrada';el('game').append(clockNode);
let clockShown=null,clockSim=null;
function turnClock(ms){
 const on=!briefing&&document.body.dataset.deployment==='deployed'&&sim.state.phase==='active';if(clockNode.hidden===on)clockNode.hidden=!on;if(!on){clockShown=null;return;}
 if(clockSim!==sim){clockSim=sim;clockShown=null;}
 clockShown=runClock(clockShown,insideSeconds(sim.state),ms,reducedMotion.matches);const face=clockFace(clockShown);if(clockNode.firstChild.textContent!==face)clockNode.firstChild.textContent=face;
}
// Somebody goes down in silence: the camera leans in to see it.
function seeKnock(fresh){
 const knock=fresh.find(f=>f.knock&&!f.hostile),target=knock&&sim.state.guards[knock.targetIndex];
 if(!target||briefing||lean||touchPhone.matches||reducedMotion.matches||document.querySelector('dialog[open]'))return;
 clearPreview();leanOver(target,LEAN.knock.figure,LEAN.knock.hold);
}
function openAimedShot(enemy){
 const a=sim.selection()[0],target=sim.state.guards[enemy];
 if(!a||!target||!squadObservesGuard(sim,target))return;
 const initialSim=sim,selected=sim.state.selected,slot=a.loadout.slots[a.loadout.activeSlot];
 const validTarget=()=>sim===initialSim&&sim.state.selected===selected&&sim.state.guards[enemy]===target&&squadObservesGuard(sim,target);
 const spot=screenBox([target]),live=leanOver(target);
 aimView.open({...(live??{art:rivalFigure(target),at:{x:spot.x,y:spot.bottom}}),caption:a.name+' · '+equipmentSlotLabel(slot),unknown:isUnidentifiedSlot(slot),disrupted:guardDisrupted(target,sim.state.turn?.round),
  quote:zone=>validTarget()?sim.previewAimedAttack(enemy,zone):null,
  fire:zone=>{const ok=validTarget()&&sim.aimedAttack(enemy,zone);if(ok&&lean)lean.until=performance.now()+LEAN.hold;tone(ok?480:125);if(ok)sync();return ok;}});
}
const touchPhone=window.matchMedia(PHONE_QUERY),touchOrders=createTouchOrderMode();
const touchOrderButton=document.createElement('button');touchOrderButton.type='button';touchOrderButton.id='touch-orders';touchOrderButton.className='action';touchOrderButton.hidden=true;
touchOrderButton.innerHTML='<span class="action-icon" aria-hidden="true">◎</span><span class="action-name">Órdenes</span>';touchOrderButton.setAttribute('aria-pressed','false');
el('camera-bar').append(touchOrderButton);
function refreshTouchOrders(){
 const s=sim.state,available=touchPhone.matches&&!briefing&&s.phase==='active'&&(s.mode!=='turns'||sim.movementWindow())&&!panMode&&!lureMode&&!smokeMode;
 if(!available)touchOrders.cancel();
 const hidden=!touchPhone.matches||briefing,pressed=String(touchOrders.armed);
 if(touchOrderButton.hidden!==hidden)touchOrderButton.hidden=hidden;
 if(touchOrderButton.disabled===available)touchOrderButton.disabled=!available;
 if(touchOrderButton.getAttribute('aria-pressed')!==pressed){
  touchOrderButton.setAttribute('aria-pressed',pressed);
  touchOrderButton.querySelector('.action-name').textContent=touchOrders.armed?'Cancelar':'Órdenes';
  el('game').classList.toggle('touch-orders-armed',touchOrders.armed);
 }
}
function cancelTouchOrders(){if(!touchOrders.armed)return;touchOrders.cancel();refreshTouchOrders();lastStatus='';}
touchOrderButton.addEventListener('click',()=>{if(touchOrderButton.disabled||touchOrderButton.hidden)return;clearPreview();if(touchOrders.armed)touchOrders.cancel();else touchOrders.arm();refreshTouchOrders();lastStatus='';sync();});
function syncControlHelp(){
 const touch=touchPhone.matches;
 el('touch-camera-help').hidden=!touch;
 el('touch-actions-help').hidden=!touch;
 el('pointer-actions-help').hidden=touch;
}
syncControlHelp();
touchPhone.addEventListener('change',()=>{syncControlHelp();cancelTouchOrders();lastStatus='';sync();});
document.addEventListener('pointerdown',e=>{if(!touchOrderButton.contains(e.target)&&!el('game').contains(e.target))cancelTouchOrders();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelTouchOrders();});
// Right-click menu: fire modes on an enemy, plus whatever the selected
// operative can do from where it stands (takedown, body, cabinet, reload).
// Walk-and-takedown for a rival the squad can see; null when it does not apply.
function strikePlan(enemy){return typeof sim.previewStrike==='function'&&previewAvailable()&&squadObservesGuard(sim,sim.state.guards[enemy])?sim.previewStrike(enemy):null;}
function brawlPlan(enemy){return typeof sim.previewBrawl==='function'&&previewAvailable()&&squadObservesGuard(sim,sim.state.guards[enemy])?sim.previewBrawl(enemy):null;}
const ACTION_REASONS={unarmed:'Sin navaja ni balas',watched:'Te vería llegar',blocked:'Sin camino hasta su lado',empty:'Sin botiquín',already:'Ya vas disfrazado',none:'Fuera de alcance',looted:'Cuerpo ya saqueado',capacity:'Carga insuficiente',aware:'Te ha visto',busy:'Ocupado',phase:'Espera tu turno',budget:'AP insuficientes',pause:'Pausa para actuar',full:'Cargador lleno',reserve:'Sin munición de reserva',inactive:'Misión terminada'};
function menuButton(parent,label,detail,ok,run,data={}){
 const button=document.createElement('button');button.type='button';button.className='context-action';button.setAttribute('aria-disabled',String(!ok));Object.assign(button.dataset,data);button.dataset.label=label;button.dataset.detail=detail;button.title=label+' · '+detail;button.setAttribute('aria-label',label+'. '+detail);
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
 const kind=data.mode==='aim'?'fire':data.mode?'rounds-'+data.mode:({smoke:'smoke',lure:'lure',overwatch:'overwatch','cover-me':'cover',suppress:'fire',intimidate:'shout','find-cover':'shield','rescue-escort':'person','rescue-treatment':'interact',door:'door',listen:'search','hack-device':'interact',takedown:'stealth',brawl:'person',finish:'fire',subdue:'stealth',knockout:'stealth',hush:'stealth',frisk:'search',rummage:'search','rummage-tidy':'search',drop:'move',drag:'move',carry:'move','set-down':'move',search:'search',disguise:'stealth',reload:'reload',vent:'move',stash:'stealth',enter:'stealth',exit:'move'}[data.action]||(/abrir|cerrar|puerta/i.test(label)?'door':/hack/i.test(label)?'hack':/seleccionar/i.test(label)?'person':/disparar|atacar/i.test(label)?'fire':/agacharse|levantarse/i.test(label)?'stance':/detener/i.test(label)?'stop':/mover/i.test(label)?'move':'interact'));
 const paths={'rounds-single':'<path d="M9 21V10c0-3 1.5-5 3-7 1.5 2 3 4 3 7v11zM9 17h6"/>','rounds-burst':'<path d="M3 20V11c0-2 1-4 2-5 1 1 2 3 2 5v9zM10 20V11c0-2 1-4 2-5 1 1 2 3 2 5v9zM17 20V11c0-2 1-4 2-5 1 1 2 3 2 5v9z"/>','rounds-auto':'<path d="M2 7h9M5 12h9M2 17h9"/><path d="M14 5h4c2 0 3 1 3 2s-1 2-3 2h-4zM17 10h2c2 0 3 1 3 2s-1 2-3 2h-2zM14 15h4c2 0 3 1 3 2s-1 2-3 2h-4z"/>',smoke:'<path d="M7 18a4 4 0 0 1-1-8 5 5 0 0 1 9-3 4.5 4.5 0 0 1 3 8M4 21h9M16 21h4M9 14h8"/>',lure:'<circle cx="6" cy="18" r="2.5"/><path d="M9 12a7 7 0 0 1 4 6M10 7a12 12 0 0 1 8 11M11 2a17 17 0 0 1 12 16"/>',overwatch:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',cover:'<circle cx="6" cy="6" r="2.5"/><path d="M2 20v-4a4 4 0 0 1 8 0v4M13 9h9M13 14h6M13 19h9"/>',shield:'<path d="M12 2 4 5v6c0 5 3 9 8 11 5-2 8-6 8-11V5z"/>',shout:'<path d="M3 10v4h4l8 5V5l-8 5zM18 9a4 4 0 0 1 0 6M20.5 6a8 8 0 0 1 0 12"/>',fire:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',move:'<path d="M12 3v18M3 12h18M12 3l-3 3m3-3 3 3M21 12l-3-3m3 3-3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3"/>',stance:'<circle cx="12" cy="5" r="2"/><path d="m9 10 3-2 3 2-2 4h-4zm0 4-3 6m7-6 4 6M3 21h18"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',door:'<path d="M5 21V4l13-2v19M5 21h15M10 12h.01"/>',hack:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-5-9 3-3 2 2 3-4"/>',stealth:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/><path d="m4 4 16 16"/>',person:'<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10h5m-2.5-2.5v5"/>',reload:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"/>',interact:'<path d="M12 3v18M3 12h18"/>'};icon.innerHTML=paths[kind]||paths.interact;
 const text=document.createElement('span');text.className='context-action-label';text.textContent=label+' · '+detail;button.append(icon,text);
 const hint=el('fire-menu-weapon');button.addEventListener('mouseenter',()=>{hint.textContent=label+'\n'+detail;});button.addEventListener('focus',()=>{hint.textContent=label+'\n'+detail;});
 button.onclick=()=>{if(!ok)return;fireMenu.close();run();focusGame();};parent.append(button);return button;
}
const takedownName=plan=>'Derribo'+(plan?.ok&&Number.isFinite(plan.chance)?' '+plan.chance+' %':'');
function contextActions(index,wx,wy){
 const s=sim.state,turns=s.mode==='turns',out=[],near=(p,r)=>Math.hypot(p.x-wx,p.y-wy)<r,enemy=enemyAt(wx,wy);
 const detail=(plan,text)=>[text,turns&&plan.ap?plan.ap+' AP':'',plan.ok?'':ACTION_REASONS[plan.reason]||'No disponible'].filter(Boolean).join(' · ');
 const commit=fn=>()=>{clearPreview();const ok=fn();tone(ok?300:125);sync();};
 const cleanup=sim.previewCasingCleanup(index,wx,wy);if(cleanup?.count||cleanup?.pending)out.push({id:'collect-casings',label:'Recoger casquillos',detail:cleanup.count?detail(cleanup,cleanup.count+' encontrados'):'Disponibles en el siguiente turno',ok:cleanup.ok,run:commit(()=>sim.collectCasings(index,wx,wy))});
 const coverPlan=sim.previewFindCover(observedGuards(sim));
 if(coverPlan){
  const label=coverPlan.ok?(coverPlan.cover==='full'?'Cobertura total':'Cobertura parcial')+(turns?' · '+coverPlan.cost+' AP':''):'Sin cobertura mejor frente a amenazas visibles';
  out.push({id:'find-cover',label:'Buscar cobertura',detail:label,ok:coverPlan.ok,run:commit(()=>sim.findCover(observedGuards(sim)))});
 }
 const out_of_reach=plan=>({...plan,ok:false,reason:'none'});
 const td=sim.previewTakedown(index),reach=enemy>=0?strikePlan(enemy):null,fists=enemy>=0?brawlPlan(enemy):null;
 if(fists)out.push({id:'brawl',figures:{damage:fists.low+'–'+fists.high,...(fists.ok?{note:[fists.moveAp?'Se acerca':'Cuerpo a cuerpo',fists.blade?'con '+fists.blade:'',fists.padded?'su blindaje amortigua':''].filter(Boolean).join(' · ')}:{})},label:'Golpear '+fists.chance+' %',detail:detail(fists,[fists.moveAp?'Se acerca':'',brawlText(fists)].filter(Boolean).join(' · ')),ok:fists.ok,run:commit(()=>sim.brawl(enemy))});
 else if(reach)out.push({id:'takedown',label:takedownName(reach),detail:detail(reach,[reach.ok&&reach.moveAp?'Se acerca':'',reach.ok&&reach.factors?oddsText(reach):''].filter(Boolean).join(' · ')),ok:reach.ok,run:commit(()=>sim.strike(enemy))});
 else if(enemy>=0&&td){const mine=td.guard===enemy;out.push({id:'takedown',label:mine?takedownName(td):'Derribo',detail:detail(mine?td:out_of_reach(td),mine&&td.ok?oddsText(td):''),ok:td.ok&&mine,run:commit(()=>sim.takedown(index))});}
 const bystander=(s.civilians??[]).findIndex(c=>near(c,.6)&&squadObservesGuard(sim,c));
 if(bystander>=0){
  const c=s.civilians[bystander],held=c.mode==='subdued',plan=s.selected===index?sim.previewCivilianOrder(bystander):held?sim.previewFrisk(index,bystander):sim.previewSubdue(index,bystander);
  if(plan&&!(held&&c.searched)){const mine=plan.civilian===bystander;out.push({id:held?'frisk':'subdue',label:held?'Registrar civil':'Reducir civil',detail:detail(mine?plan:out_of_reach(plan),[plan.ok&&plan.moveAp?'Se acerca':'',held?c.profile.name:'Sin herirlo'].filter(Boolean).join(' · ')),ok:plan.ok&&mine,run:commit(()=>s.selected===index?sim.orderCivilian(bystander):held?sim.frisk(index,bystander):sim.subdue(index,bystander))});}
 }
 const dragPlan=sim.previewDrag(index),hidePlan=sim.previewHide(index);
 const bodies=s.guards.map((g,i)=>({g,i})).filter(({g})=>g.hp===0&&!g.stashed&&g.draggedBy==null&&squadObservesGuard(sim,g)&&near(g,.5)).sort((p,q)=>Math.hypot(p.g.x-wx,p.g.y-wy)-Math.hypot(q.g.x-wx,q.g.y-wy));
 const body=bodies[0]?.i??-1;
 if(dragPlan?.action==='drop')out.push({id:'drop',label:'Soltar cuerpo',detail:detail(dragPlan,'Lo deja aquí'),ok:dragPlan.ok,run:commit(()=>sim.drag(index))});
 else if(body>=0&&dragPlan&&(!isHeld(s.guards[body])||planHaul(s)&&s.guards[body]===planMark(s))){const mine=dragPlan.guard===body;out.push({id:'drag',label:planHaul(s)&&s.guards[body]===planMark(s)?'Llevarse a '+s.plan.name:'Arrastrar cuerpo',detail:detail(mine?dragPlan:out_of_reach(dragPlan),'Agachado y más lento'),ok:dragPlan.ok&&mine,run:commit(()=>sim.drag(index))});}
 const awake=body>=0&&isHeld(s.guards[body])?sim.previewKnockout(index,body):null;
 if(awake)out.push({id:'knockout',label:'Dejarlo inconsciente',detail:detail(awake,'Sigue despierto'),ok:awake.ok,run:commit(()=>sim.knockout(index,body))});
 if(awake&&!s.guards[body].asked)for(const [what,words] of Object.entries(ASKS)){const q=sim.previewAsk(index,body,what);if(q&&q.reason!=='already')out.push({id:'ask-'+what,label:words.label,detail:detail(q,words.note),ok:q.ok,run:commit(()=>sim.ask(index,body,what))});}
 const shouter=captiveAwake(s)?s.guards.indexOf(captiveMark(s)):-1,quietens=shouter>=0&&(body===shouter||dragPlan?.guard===shouter)?sim.previewHush(index):null;
 if(quietens)out.unshift({id:'hush',label:'Dormirlo otra vez',detail:detail(quietens,quietens.odds?quietens.odds+' % de pasarse y matarlo':'Deja de gritar'),ok:quietens.ok,run:commit(()=>sim.hush(index))});
 const last=body>=0?sim.previewFinish?.(index,body):null;
 if(last&&canBeFinished(s.guards[body]))out.push({id:'finish',label:'Rematar',detail:detail(last,last.with==='blade'?'En silencio, con '+last.blade:last.with?'Un tiro. Se oirá':''),ok:last.ok,run:commit(()=>sim.finish(index,body))});
 const searchFor=dragPlan?.action==='drop'?dragPlan.guard:body;
 if(searchFor>=0){
  const sp=sim.previewSearch(index,{guard:searchFor});
  if(sp)out.push({id:'search',label:'Saquear cuerpo',detail:sp.canSelect?'Elegir objetos':detail(sp,sp.ok?'Recoger material':''),ok:sp.ok||sp.canSelect,run:()=>lootBody(index,searchFor,dragPlan?.action==='drop'?[]:bodies.map(b=>b.i))});
 }
 const dp=sim.previewDisguise(index),wearFor=dragPlan?.action==='drop'?dragPlan.guard:body;
 if(dp&&wearFor>=0){const g=s.guards[wearFor],mine=dp.guard===wearFor;
  if(g.stripped)out.push({id:'disguise',label:'Ponerse el uniforme',detail:'Ya no lleva uniforme',ok:false,run:()=>{}});
  else out.push({id:'disguise',label:'Ponerse el uniforme',detail:detail(dp.reason==='already'?{...dp,reason:'already'}:mine?dp:out_of_reach(dp),'Solo te descubren de cerca'),ok:dp.ok&&mine,run:commit(()=>sim.disguise(index))});}
 if(hidePlan){
  const clicked=s.hideSpots.some(p=>near(p,.7)),text={stash:['Guardar cuerpo','En el archivador, fuera de vista'],enter:['Esconderse','Invisible hasta moverse o actuar'],exit:['Salir del escondite','']}[hidePlan.action];
  if(hidePlan.ok||clicked)out.push({id:'hide-'+hidePlan.action,label:text[0],detail:detail(hidePlan,text[1]),ok:hidePlan.ok,run:commit(()=>sim.hide(index))});
 }
 const dx=Math.floor(wx),dy=Math.floor(wy),ear=sim.previewListen?.(index,dx,dy);
 if(ear)out.push({id:'listen',label:'Escuchar tras la puerta',detail:detail(ear,'Sin hacer ruido'),ok:ear.ok,run:commit(()=>sim.listen(index,dx,dy))});
 const drawer=(s.drawers??[]).findIndex(d=>near(d,.7)),rummage=drawer>=0?sim.previewRummage(index,drawer):null;
 if(rummage)out.push({id:'rummage',label:'Registrar '+rummage.name,detail:detail(rummage,rummage.noise?'Hay que forzarla. Se oirá':'Quedará revuelto'),ok:rummage.ok,run:commit(()=>sim.rummage(index,drawer))});
 const careful=rummage&&!rummage.noise?sim.previewRummage(index,drawer,true):null;
 if(careful)out.push({id:'rummage-tidy',label:'Registrar y dejarlo igual',detail:detail(careful,'Sin que se note'),ok:careful.ok,run:commit(()=>sim.rummage(index,drawer,true))});
 const vent=contextVentOrder(sim,index,wx,wy);
 if(vent)out.push({...vent,run:commit(vent.run)});
 const rv=sim.previewRevive(index),fallen=s.agents.findIndex(o=>o.downed&&near(o,.6));
 if(rv&&fallen>=0){const mine=rv.target===fallen;out.push({id:'revive',label:'Reanimar a '+s.agents[fallen].name,detail:detail(mine?rv:out_of_reach(rv),'Botiquín · vuelve con '+rv.hp+' de salud'+(rv.companionBonus?' · cohesión +'+rv.companionBonus+' HP':'')),ok:rv.ok&&mine,run:commit(()=>sim.revive(index))});}
 const cp=sim.previewCarry(index);
 if(cp?.action==='drop')out.push({id:'set-down',label:'Soltar a '+s.agents[cp.target].name,detail:detail(cp,'Lo deja aquí'),ok:cp.ok,run:commit(()=>sim.carry(index))});
 else if(cp&&fallen>=0){const mine=cp.target===fallen;out.push({id:'carry',label:'Cargar con '+s.agents[fallen].name,detail:detail(mine?cp:out_of_reach(cp),'Agachado y más lento'),ok:cp.ok&&mine,run:commit(()=>sim.carry(index))});}
 const rl=sim.previewReload(index);
 if(rl)out.push({id:'reload',label:rl.jammed?'Despejar':'Recargar',detail:detail(rl,rl.ok?(rl.jammed?'Encasquillada':'+'+rl.rounds+' balas'):''),ok:rl.ok,run:()=>inventoryAction('reload',index,()=>sim.reload(index))});
 return out;
}
function openContextMenu(wx,wy,clientX,clientY){
 if(briefing||panMode||fireMenu.open||el('operative-dossier').open||sim.state.phase!=='active')return false;
 const a=sim.selection()[0];if(!a)return false;
 const categorized=touchPhone.matches||desktopHudMedia.matches;
 const index=sim.state.agents.indexOf(a),enemy=enemyAt(wx,wy),weapon=activeWeapon(a.loadout),options=el('fire-menu-options'),actions=el('fire-menu-actions');
 options.replaceChildren();actions.replaceChildren();
 const rescueTarget=rescueAtPoint(sim,wx,wy);
 if(rescueTarget){
  for(const order of rescueFieldOrders(sim,index,wx,wy))menuButton(actions,order.label,order.detail,order.ok,()=>{clearPreview();const ok=order.run();tone(ok?340:125);sync();},{action:order.id});
 }else{
 const reasons={range:'Fuera de alcance',blocked:'Visión bloqueada',budget:'AP insuficientes',ammo:'Munición insuficiente',reserved:'Munición reservada para Overwatch'};
 if(enemy>=0&&previewAvailable()&&sim.previewAttack(enemy))for(const mode of weapon.modes){
  const plan=sim.previewAttack(enemy,mode);if(!plan)continue;
  menuButton(options,FIRE_MODES[mode].label,(isUnidentifiedSlot(a.loadout.slots[a.loadout.activeSlot])?'Acierto desconocido':attackChanceLabel(plan))+' · '+plan.ap+' AP · '+plan.rounds+(plan.rounds===1?' bala · ':' balas · ')+attackDisplayOutcome(plan,isUnidentifiedSlot(a.loadout.slots[a.loadout.activeSlot]))+(!plan.ok?' · '+reasons[plan.reason]:''),plan.ok,()=>{const ok=sim.attack(enemy,mode);tone(ok?480:125);sync();},{mode,...attackFigures(plan,isUnidentifiedSlot(a.loadout.slots[a.loadout.activeSlot])),...(plan.ok?{}:{blocked:reasons[plan.reason]})});
 }
 if(enemy>=0&&sim.state.mode==='realtime')for(const mode of weapon.modes){
  const detail=mode==='single'?'Un disparo':mode==='burst'?'Hasta 3 disparos':'Fuego continuo';
  menuButton(options,FIRE_MODES[mode].label,detail,true,()=>{const ok=sim.attack(enemy,mode);tone(ok?480:125);sync();},{mode});
 }
 if(enemy>=0&&previewAvailable()&&sim.previewAttack(enemy)){const plan=sim.previewAimedAttack(enemy,'torso');if(plan)menuButton(options,'Apuntar','Disparo localizado · '+plan.ap+' AP · 1 bala',plan.ok,()=>openAimedShot(enemy),{mode:'aim',note:'Eliges dónde'});}
 const demand=enemy>=0&&previewAvailable()&&observedGuards(sim).includes(sim.state.guards[enemy])?sim.previewIntimidate(enemy,index):null;
 if(demand)menuButton(actions,'¡Al suelo!',intimidateLabel(demand),demand.ok,()=>{const ok=sim.intimidate(enemy,index);tone(ok?480:125);sync();},{action:'intimidate',...(demand.ok?{chance:demand.chance+' %',note:'Si se niega, os ataca'}:{})});
 for(const act of contextActions(index,wx,wy))menuButton(actions,act.label,act.detail,act.ok,act.run,{action:act.id,...act.figures});
 const device=contextDeviceOrder(sim,index,wx,wy),ally=sim.state.agents.findIndex(p=>p.hp>0&&Math.hypot(p.x-wx,p.y-wy)<.4);
 if(device&&enemy<0&&ally<0){
  menuButton(actions,device.label,device.detail,device.ok,()=>{clearPreview();const ok=device.run();tone(ok?340:125);sync();},{action:device.id});
  for(const order of [device.attack,device.jam].filter(Boolean))menuButton(actions,order.label,order.detail,order.ok,()=>{clearPreview();const ok=order.run();tone(ok?480:125);sync();},{action:order.id});
 }
 if(enemy<0&&!device&&ally<0){
  // Suppressive fire needs sim support (previewFireAt/fireAt); without it the wheel still opens.
  if(typeof sim.previewFireAt==='function'){
  const firePlan=sim.previewFireAt(wx,wy),fireReason={range:'Fuera de alcance',blocked:'Visión bloqueada',ammo:'Cargador vacío',budget:'AP insuficientes',reserved:'Bala reservada para Overwatch',inactive:'Operación no disponible'}[firePlan?.reason]||'Sin disparo disponible';
  menuButton(actions,'Disparar aquí',firePlan?.ok?squares(firePlan.distance)+' · '+firePlan.ap+' AP · 1 bala':fireReason,!!firePlan?.ok,()=>{const ok=sim.fireAt(wx,wy);tone(ok?480:125);sync();},{action:'suppress'});}
  const movePlan=sim.state.mode==='turns'?sim.previewMove(wx,wy,true):null;
  menuButton(actions,movePlan?.partial?'Avanzar hasta el límite de AP':'Mover aquí',movePlan?(movePlan.ok?movePlan.ap+' AP · '+squares(movePlan.distance):movePlan.reason):'Ordenar al operativo seleccionado',(sim.state.mode!=='turns'||!!movePlan?.ok),()=>{const ok=sim.order(wx,wy,false,true);tone(ok?390:125);sync();},{action:'move'});
  const pairSpot=sim.previewCoverAt(wx,wy,observedGuards(sim)),px=pairSpot?.ok?pairSpot.x:wx,py=pairSpot?.ok?pairSpot.y:wy,pair=observedGuards(sim).some(g=>g.hp>0)?sim.previewCoverMe(px,py,observedGuards(sim)):null;
  if(pair)menuButton(actions,'Cúbreme hasta aquí',coverMeLabel(pair,sim.state.agents).replace(/^Cúbreme(:| ·) /,''),pair.ok,()=>{const ok=sim.coverMe(px,py,observedGuards(sim));tone(ok?480:125);sync();},{action:'cover-me'});
  if(sim.state.mode==='realtime')menuButton(actions,'Detener al equipo','Cancelar movimiento y fuego automáticos',true,()=>{sim.stop();sync();},{action:'stop'});
  menuButton(actions,sim.state.agents.every(p=>p.crouch)?'Levantarse':'Agacharse','Cambiar postura del equipo',!categorized||!el('quiet').disabled,()=>{const ok=!!sim.toggleCrouch();tone(ok?390:125);sync();},{action:'stance'});
 }
 if(ally>=0)menuButton(actions,'Seleccionar '+sim.state.agents[ally].name,'Cambiar el operativo activo',true,()=>{sim.select(ally);sync();},{action:'select'});
 if(categorized){
  // Both categorized wheels use the same validated simulation methods.
  // Throw at the actual held position, never at an implicitly chosen tile.
  if(ally<0){
   for(const [id,label,actor,preview,perform] of [
    ['smoke','Lanzar humo aquí',smokeAgent(),(i,x,y)=>sim.previewSmoke(i,x,y),(i,x,y)=>sim.throwSmoke(i,x,y)],
    ['lure','Lanzar señuelo aquí',lureAgent(),(i,x,y)=>sim.previewLure(i,x,y),(i,x,y)=>sim.throwLure(i,x,y)]
   ]){
    const plan=preview(actor,wx,wy);
    const reason={range:'Fuera de alcance',blocked:'Sin línea de visión',empty:'Sin existencias',budget:'AP insuficientes',phase:'Espera tu turno',busy:'Operativo ocupado'}[plan?.reason]||'No disponible';
    menuButton(actions,label,plan?.ok?(plan.ap?plan.ap+' AP':'Disponible'):reason,!!plan?.ok,()=>{clearPreview();const ok=perform(actor,wx,wy);tone(ok?380:125);sync();},{action:id});
   }
  }
  if(ally>=0){
   menuButton(actions,'Inventario y ficha de '+sim.state.agents[ally].name,'Equipo, botiquín y estadísticas',true,()=>openDossier(ally,'inventory'),{action:'dossier'});
  }
  // Selection-wide orders remain available on every target. Delegate to the
  // original controls, with their live disabled/hidden state and handlers.
  const entries=[['quiet',sim.selection().every(p=>p.crouch)?'Levantarse':'Agacharse'],['gait',gaitOf(sim.selection())==='walk'?'Correr':'Andar'],['overwatch','Overwatch'],['append',appendMode?'Desactivar encadenar ruta':'Encadenar ruta'],['hold','Esperar'],['go','Liberar equipo'],['stop','Detener equipo']];
  for(const [id,label] of entries){
   const b=el(id);if(b.hidden||actions.querySelector('[data-action="'+id+'"]')||id==='stop'&&enemy<0&&!device&&ally<0||id==='quiet'&&enemy<0&&!device&&ally<0)continue;
   menuButton(actions,label,b.dataset.tip||b.title||'Orden de la escuadra',!b.disabled,()=>{if(!b.disabled)b.click();},{action:id});
  }
 }
 }
 if(!options.children.length&&!actions.children.length)return false;
 clearPreview();el('fire-menu-title').textContent=rescueTarget?'Rescate':categorized?'Órdenes tácticas':options.children.length?'Modos de disparo':'Acciones';el('fire-menu-weapon').textContent=rescueTarget?rescueTarget.name+' · '+rescueTarget.hp+'/'+rescueTarget.maxHp+' HP':operativeCallsign(a)+' · '+(isUnidentifiedSlot(a.loadout.slots[a.loadout.activeSlot])?equipmentSlotLabel(a.loadout.slots[a.loadout.activeSlot]):weapon.name);
 fireMenu.showModal();
 if(desktopHudMedia.matches&&!touchPhone.matches){
  const who=enemy>=0?sim.state.guards[enemy]:null,body=(sim.state.civilians??[]).find(c=>squadObservesGuard(sim,c)&&Math.hypot(c.x-wx,c.y-wy)<.6),friend=sim.state.agents.find(p=>p.hp>0&&Math.hypot(p.x-wx,p.y-wy)<.4);
  mountOrderCard(fireMenu,options,actions,{x:clientX,y:clientY},{fight:enemy>=0,title:rescueTarget?rescueTarget.name:who?[rivalLabel(who)||'Rival',...limbWords(who)].join(' · '):friend?friend.name:body?body.profile.name+' (civil)':'Órdenes',caption:el('fire-menu-weapon').textContent+(who?' · a '+squares(Math.hypot(a.x-who.x,a.y-who.y)):'')});return true;
 }
 if(categorized){mountMobileRadial(fireMenu,options,actions,{x:clientX,y:clientY},el('fire-menu-weapon').textContent);return true;}
 const rect=fireMenu.getBoundingClientRect(),margin=8,size=rect.width,radius=size*.36,buttons=[...options.children,...actions.children];
 buttons.forEach((button,i)=>{const angle=-Math.PI/2+i*Math.PI*2/buttons.length;button.style.left=(size/2+Math.cos(angle)*radius-22)+'px';button.style.top=(size/2+Math.sin(angle)*radius-22)+'px';});
 fireMenu.style.left=Math.max(margin,Math.min(clientX-size/2,innerWidth-size-margin))+'px';
 fireMenu.style.top=Math.max(margin,Math.min(clientY-size/2,innerHeight-size-margin))+'px';
 (fireMenu.querySelector('#fire-menu-options button[aria-disabled=false],#fire-menu-actions button[aria-disabled=false]')||el('fire-menu-close')).focus();
 return true;
}
el('fire-menu-close').onclick=()=>fireMenu.close();
fireMenu.addEventListener('click',e=>{if(e.target!==fireMenu)return;const r=fireMenu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fireMenu.close();});
function updateAttackPreview(index){
 clearPreview();
 if(!previewAvailable()||!squadObservesGuard(sim,sim.state.guards[index]))return null;
 const p=sim.previewAttack(index);if(!p)return null;
 attackPreview=p;{const s=sim.state,a=sim.selection()[0];if(a)rises.aim(a,index,s.turn?.round??0,sim.aimCosts(a),p,visualTime,{scatter:activeWeapon(a.loadout)?.category==='shotguns'});}const reach=strikePlan(index);p.strikeAp=reach?.ok?reach.ap:null;p.strikeChance=reach?.chance??null;const fists=brawlPlan(index);p.brawl=fists?.ok?fists:null;
 const node=el('move-preview');node.hidden=false;node.dataset.affordable=String(p.ok);node.dataset.attack=String(p.ok);
 const reason=attackBlockLabel(p.reason);
 const cover={none:'Sin cobertura',partial:'Cobertura parcial · menor probabilidad de impacto',full:'Cobertura total'}[p.cover];
 node.textContent=(p.ok?'Ataque':'Ataque no disponible · '+reason)+' · '+p.ap+' AP · '+squares(p.distance)+' · '+cover+' · '+(p.ok?(isUnidentifiedSlot(sim.selection()[0]?.loadout?.slots?.[sim.selection()[0]?.loadout?.activeSlot])?'Resultado desconocido':p.hitChance+'% acierto · Hasta '+p.damage+' daño si acierta'+(p.armor?' · '+p.armor+': '+p.torsoDamage+' en el torso':'')+(p.distance>p.optimal+.25?' · Pasado el alcance óptimo ('+String(p.optimal).replace('.',',')+' cas.)':'')+(p.wear?' · Arma gastada: −'+p.wear.hit+' acierto, encasquilla '+String(p.wear.jam).replace('.',',')+' %':'')+(p.kick?' · Retroceso del tiro anterior: −'+p.kick+' acierto':'')+(p.knockdown?' · A quemarropa: lo tumba':'')+roundNote(sim.selection()[0]))+' · '+(p.available-p.ap)+' AP restantes':reason)+(rivalLabel(sim.state.guards[attackPreview?.index])?' · '+rivalLabel(sim.state.guards[attackPreview.index]):'');
 if(p.brawl)node.textContent+=' · T: golpear '+p.brawl.chance+' % · '+brawlText(p.brawl)+' · '+p.brawl.ap+' AP';
 else if(p.strikeAp)node.textContent+=' · T: derribo '+(p.strikeChance===null?'':p.strikeChance+' % · ')+p.strikeAp+' AP';
 if(guardPinned(sim.state.guards[index],sim.state.turn.round)||guardPinned(sim.state.guards[index],sim.state.turn.round+1))node.textContent+=' · Clavado: dispara mucho peor esta fase';
 else if(guardDisrupted(sim.state.guards[index],sim.state.turn.round)||guardDisrupted(sim.state.guards[index],sim.state.turn.round+1))node.textContent+=' · Desestabilizado esta fase';
 return p;
}
// Says who is not a rival, right on the map.
const civilianTags=new Map();
function civilianTag(c,seen){
 for(const [key,text] of civilianTags)if(!sim.state.civilians.includes(key)){text.destroy();civilianTags.delete(key);}
 let tag=civilianTags.get(c);if(!tag){if(!seen)return;tag=premiumScene.add.text(0,0,'CIVIL',{fontFamily:'system-ui,sans-serif',fontSize:'9px',fontStyle:'bold',color:'#16301b',backgroundColor:'#b9dfb4e6',padding:{x:3,y:1}}).setOrigin(.5,0).setDepth(5);civilianTags.set(c,tag);}
 tag.setPosition(c.x*S,c.y*S+21).setVisible(seen);
}
// Bystanders are never a target, but one click deals with them.
let civilianHover=-1;
function civilianText(index,plan){
 const c=sim.state.civilians[index],name=c.profile.name+' (civil)';if(!plan)return name;
 return name+' · '+(plan.action==='frisk'?'Registrar':'Reducir sin herirlo')+' · '+(plan.ok?(plan.moveAp?'Se acerca · ':'')+plan.ap+' AP':ACTION_REASONS[plan.reason]||'No disponible');
}
function updateCivilianPreview(index){
 clearPreview();civilianHover=index;const plan=previewAvailable()?sim.previewCivilianOrder(index):null,node=el('move-preview');
 node.hidden=false;node.dataset.affordable=String(!!plan?.ok);node.textContent=civilianText(index,plan);renderReadout(node,readoutSegments(node.textContent));return plan;
}
function updatePreview(x,y,force=false){
 const actor=fieldActorTarget(sim,x,y);
 if(actor?.kind==='civilian'){updateCivilianPreview(actor.index);return null;}
 if(actor?.kind==='ally'){clearPreview();return null;}
 if(actor?.kind==='enemy')return updateAttackPreview(actor.index);
 if(!movePreviewAvailable()){clearPreview();return null;}
 if(attackPreview)clearPreview();
 const a=sim.selection()[0],observed=observedGuards(sim),stamp=[sim.state.selected,a.x,a.y,a.ap,a.crouch,a.gait,a.disguised,a.hidden,a.dragging,a.carrying,!!a.hack,sim.state.carrier,sim.state.time,...observed.map(g=>[g.x,g.y,g.angle,g.hp,g.mode].join(',')),...sim.state.smokes.map(c=>[c.x,c.y,c.r,c.left].join(',')),...sim.state.security.breakers.map(b=>b.hacked),activePowerEvent(sim.state)?.label,...sim.state.security.sensors.map(c=>[c.active,c.jamRounds,sim.cameraPowered(c),sensorAngle(c,sim.state.time)].join(',')),...[...sim.doors.values()].map(d=>d.open),x,y].join('|');
 if(!force&&stamp===previewStamp)return movePreview;
 previewStamp=stamp;movePreview=publicMovePreview(sim.previewMove(x,y,true),sim.state.guards,observed);
 const p=movePreview,node=el('move-preview');destinationCover=p?.ok?sim.previewDestinationProtection(p.destination,observed):null;destinationSight=p?.ok?guardSightAtDestination(sim,p.destination,observed):null;destinationCamera=p?.ok?cameraSightAtDestination(sim,p.destination):null;routeRisk=p?.ok?routeSightRisk(sim,p.route,observed):null;node.hidden=false;node.dataset.affordable=String(!!p?.ok);
 const acts=(p?.obstacles||[]).map(o=>o.action+(o.ap?' +'+o.ap+' AP':'')).join(' · ');
 node.textContent=p?.reason==='locked'?'Bloqueada por cerradura electrónica · '+acts+' desde la puerta':p?.reason==='occupied'?'Ruta bloqueada · '+acts:p?.route.length?p.ap+' AP · '+squares(p.distance)+(acts?' · '+acts:'')+' · '+(p.ok?(p.available-p.ap)+' AP restantes':p.reason==='stationary'?'Sin desplazamiento':'AP insuficientes'):'Ruta no disponible';if(p?.ok){const mover=sim.selection()[0];node.textContent+=' · '+(mover.crouch?'Silencioso':'Pasos audibles a '+(mover.gait==='walk'?NOISE.walk:NOISE.step).toString().replace('.',',')+' u');if(sim.lightAt(p.destination.x,p.destination.y)>=.5)node.textContent+=' · Bajo un foco'+(mover.crouch?': agachado se te ve como de pie':'');}
 if(p?.partial)node.textContent+=' · Avance parcial · Destino completo: '+p.requestedAp+' AP · Confirma con otro clic/toque';
 if(routeRisk?.segments.length)node.textContent+=' · Ruta expuesta ahora: '+[routeRisk.guards?routeRisk.guards+' vigilante'+(routeRisk.guards===1?'':'s'):'',routeRisk.cameras?routeRisk.cameras+' cámara'+(routeRisk.cameras===1?'':'s'):''].filter(Boolean).join(', ');
 watchCross=p?.ok?sim.watchCrossed(sim.selection()[0],p.route,[...observed,...rememberedWatches(sim.state.guards,observed)]).length:0;if(watchCross)node.textContent+=' · Os disparan al pasar: '+(watchCross===1?'uno espera':watchCross+' esperan')+' con el arma en alto';
 if(destinationSight)node.textContent+=' · Destino visto ahora por '+destinationSight+crew(' vigilante'+(destinationSight===1?'':'s'));
 if(destinationCamera)node.textContent+=' · Destino bajo '+destinationCamera+' cámara'+(destinationCamera===1?'':'s')+' ahora';
 if(destinationCover){
  const c=destinationCover,parts=[];
  if(c.exposed)parts.push(c.exposed+' sin protección');
  if(c.partial)parts.push(c.partial+' parcial');
  if(c.full)parts.push(c.full+' bloqueados');
  if(c.outside)parts.push(c.outside+' fuera de alcance');
  node.textContent+=' · Amenazas observadas: '+(parts.join(', ')||'ninguna');
 }
 renderReadout(node,readoutSegments(node.textContent));
 return p;
}
let obstacleTexts=[];
function obstacleLabels(list){if(!premiumScene)return;while(obstacleTexts.length<list.length)obstacleTexts.push(premiumScene.add.text(0,0,'',{fontFamily:'monospace',fontSize:'11px',color:'#ffe1a6',backgroundColor:'#101a20cc',padding:{x:3,y:1}}).setOrigin(.5,1).setDepth(6));obstacleTexts.forEach((t,i)=>{const o=list[i];if(!o){t.setVisible(false);return;}t.setText(o.kind==='door'?'Puerta +'+o.ap+' AP':o.kind==='lock'?'Hackear · '+o.ap+' AP':crew('Vigilante')).setColor(o.kind==='door'?'#ffe1a6':'#ffb0a3').setPosition(o.x*S,o.y*S-13).setVisible(true);});}
function inspectFieldObject(x,y){
 objectPoint=rescueAtPoint(sim,x,y)?{x,y}:fieldActorTarget(sim,x,y)?null:contextObjectAt(sim,x,y)?{x,y}:null;
}
function renderFieldObject(){
 if(!objectLabel)return;
 const rescue=objectPoint&&!briefing&&!panMode&&!lureMode&&!smokeMode&&!fireMenu.open&&sim.state.phase==='active'?rescueAtPoint(sim,objectPoint.x,objectPoint.y):null;
 if(rescue){const orders=rescueFieldOrders(sim,sim.state.selected,objectPoint.x,objectPoint.y),command=orders.find(o=>o.ok);drawContextAffordance(overlay,{x:rescue.x,y:rescue.y,color:command?0x89e5d6:0xa2b4b9},S);objectLabel.setText(rescue.name+' · '+rescue.hp+'/'+rescue.maxHp+' HP'+(command?' · '+command.label:'')).setColor('#e8c98a').setPosition(Math.max(150,Math.min(W-150,rescue.x*S)),Math.max(16,rescue.y*S-36)).setVisible(true);return;}
 const target=objectPoint&&!briefing&&!panMode&&!lureMode&&!smokeMode&&!fireMenu.open&&sim.state.phase==='active'?contextAffordance(sim,objectPoint.x,objectPoint.y):null;
 if(!target||fieldActorTarget(sim,objectPoint.x,objectPoint.y)){objectLabel.setVisible(false);return;}
 const canAct=target.command&&enemyAt(objectPoint.x,objectPoint.y)<0&&!sim.state.agents.some(a=>a.hp>0&&Math.hypot(a.x-objectPoint.x,a.y-objectPoint.y)<.4);
 drawContextAffordance(overlay,canAct?target:{...target,color:0xa2b4b9},S);
 objectLabel.setText(target.label+(canAct?' · '+target.command:'')).setColor(canAct?'#baf5d8':'#d2e9e2').setPosition(Math.max(150,Math.min(W-150,target.x*S)),Math.max(16,target.y*S-36)).setVisible(true);
}
function alarmCountdown(){const run=sim.alarmRunner();return run?'ALARMA · '+run.turns+(run.turns===1?' TURNO':' TURNOS'):'';}
// The panel is always marked; the runner only while somebody can see them.
function drawAlarmRun(observed){
 // A rookie running for help: only while somebody can see them.
 const scared=sim.runner();
 if(scared&&observed.has(scared.guard)){const g=scared.guard;gfx.lineStyle(2,0xffd36b,.9);gfx.strokeCircle(g.x*S,g.y*S,20);const line=[g,...g.route].map(p=>({x:p.x*S,y:p.y*S}));for(let i=1;i<line.length;i++)for(const [x1,y1,x2,y2] of dashSegments([line[i-1],line[i]],7,6))gfx.lineBetween(x1,y1,x2,y2);}
 const run=sim.alarmRunner();if(!run)return;
 const p={x:run.panel.x*S,y:run.panel.y*S};gfx.lineStyle(3,0xff5a4d,.95);gfx.strokeCircle(p.x,p.y,20);
 if(observed.has(run.guard)){gfx.lineStyle(2,0xff5a4d,.8);for(const [x1,y1,x2,y2] of dashSegments([{x:run.guard.x*S,y:run.guard.y*S},p],9,6))gfx.lineBetween(x1,y1,x2,y2);}
}
function drawCoverMe(){
 const p=coverMePlan;if(!p?.ok)return;
 const from=sim.state.agents[p.partner];
 for(const i of p.pinned){const g=sim.state.guards[i];overlay.lineStyle(2,0xffb45e,.85);for(const [x1,y1,x2,y2] of dashSegments([{x:from.x*S,y:from.y*S},{x:g.x*S,y:g.y*S}],9,6))overlay.lineBetween(x1,y1,x2,y2);overlay.strokeCircle(g.x*S,g.y*S,18);}
}
// Painted once per position, not once per frame.
const reachField=createReachField();let reachGfx=null,reachShown=null;
function drawReach(observed){
 if(!premiumScene)return;
 if(!reachGfx?.scene){reachGfx=premiumScene.add.graphics().setDepth(.1);reachShown=null;}
 const a=sim.selection()[0],seen=[...observed].filter(g=>g.hp>0),open=movePreviewAvailable()&&sim.state.mode==='turns'&&sim.selection().length===1&&!attackPreview&&!lureMode&&!smokeMode&&!fireMenu.open&&a?.ap>0;
 const key=open?[sim.state.selected,a.x,a.y,a.ap,a.crouch,a.dragging,a.carrying,sim.state.turn.round,[...sim.doors.values()].map(d=>+!!d.open+(d.locked?2:0)).join(''),...[...sim.state.agents,...seen].map(p=>p.x.toFixed(2)+':'+p.y.toFixed(2)+':'+(p.hp>0))].join('|'):null;
 const tiles=reachField.update(key,()=>sim.reachableSamples(seen));
 if(tiles===reachShown)return;reachShown=tiles;
 paintReach(reachGfx,tiles?.length?[...tiles,{x:a.x,y:a.y,reserve:tiles.some(t=>t.reserve)}]:null,S);el('game').dataset.reach=String(tiles?.length??0);
}
function drawMovePreview(){
 drawCoverMe();
 reachLabel?.setVisible(false);
 if(!(attackPreview?previewAvailable():movePreviewAvailable())||(!movePreview&&!attackPreview)){if(previewLabel)previewLabel.setVisible(false);obstacleLabels([]);return;}
 if(attackPreview&&!squadObservesGuard(sim,sim.state.guards[attackPreview.index])){clearPreview();obstacleLabels([]);return;}
 if(attackPreview){obstacleLabels([]);const p=attackPreview,a=sim.selection()[0],g=sim.state.guards[p.index],color=p.ok?(p.cover==='partial'?0x9ab9df:0xf1bf7c):0xff947e;overlay.lineStyle(2,color,.86);if(p.ok)overlay.lineBetween(a.x*S,a.y*S,g.x*S,g.y*S);overlay.strokeCircle(g.x*S,g.y*S,14);drawGuardLook(g);previewLabel.setText(attackMarkerLabel(p,isUnidentifiedSlot(a?.loadout?.slots?.[a?.loadout?.activeSlot]))+(p.strikeAp?'\nT · Derribo '+p.strikeAp+' AP':'')).setColor(p.ok?'#f5d4a4':'#ffad98').setPosition(Math.max(44,Math.min(W-44,g.x*S)),Math.max(12,g.y*S-19)).setVisible(touchPhone.matches);return;}
 const p=movePreview;if(!p.route.length){previewLabel.setVisible(false);obstacleLabels([]);return;}
 const color=p.ok?0x89e5c5:0xff947e;
 // Beyond this turn's AP: the rest of the requested route, dashed and dim.
 if(p.partial){overlay.lineStyle(2,0xff947e,.5);for(const [x1,y1,x2,y2] of dashSegments(routeRemainder(p).map(q=>({x:q.x*S,y:q.y*S})),7,6))overlay.lineBetween(x1,y1,x2,y2);}
 overlay.lineStyle(2,color,.88);let previous=sim.selection()[0];
 for(const t of p.route){overlay.lineBetween(previous.x*S,previous.y*S,t.x*S,t.y*S);previous=t;}
 if(routeRisk?.segments.length){overlay.lineStyle(4,0xf0ac7e,.95);for(const {from,to} of routeRisk.segments)overlay.lineBetween(from.x*S,from.y*S,to.x*S,to.y*S);}
 overlay.lineStyle(2,destinationSight||destinationCamera?0xf0ac7e:color,.95);overlay.strokeCircle(p.destination.x*S,p.destination.y*S,8);
 if(p.partial){overlay.lineStyle(1,0xff947e,.75);overlay.strokeCircle(p.requestedDestination.x*S,p.requestedDestination.y*S,9);}
 // Mark every point on the route that needs an action, with its own cost.
 for(const o of p.obstacles||[]){const x=o.x*S,y=o.y*S,c={door:0xe6c578,lock:0xff5d5d,guard:0xff5d5d}[o.kind];overlay.lineStyle(2,c,.95);if(o.kind==='guard'){overlay.lineBetween(x-9,y-9,x+9,y+9);overlay.lineBetween(x-9,y+9,x+9,y-9);}else{overlay.beginPath();overlay.moveTo(x,y-11);overlay.lineTo(x+11,y);overlay.lineTo(x,y+11);overlay.lineTo(x-11,y);overlay.closePath();overlay.strokePath();}}
 obstacleLabels(p.obstacles||[]);
 if(destinationCover){const color={exposed:0xff947e,partial:0x9ab9df,full:0x81d6b9,outside:0x9aa9ac}[destinationCover.status];overlay.lineStyle(2,color,.95);overlay.strokeCircle(p.destination.x*S,p.destination.y*S,12);}
 if(coverHover){const o=coverHover.object;overlay.lineStyle(2,coverHover.ok?0x81d6b9:0x9aa9ac,.8);overlay.strokeRect((o.x-.46)*S,(o.y-.46)*S,S*.92,S*.92);if(coverHover.ok)drawCoverShield(overlay,p.destination.x*S,p.destination.y*S,coverHover.cover);}
 previewLabel.setText(coverHover&&(coverHover.ok||p.reason!=='locked')?coverLabel(coverHover)+(destinationSight?' · VISTO':'')+(destinationCamera?' · CÁMARA':''):p.reason==='locked'?'Cerradura':p.reason==='occupied'?'Bloqueada':p.ap+' AP'+(p.partial?' · parcial':'')+(watchCross?' · OS DISPARAN':'')+(destinationSight?' · VISTO':'')+(destinationCamera?' · CÁMARA':'')).setColor(watchCross?'#ffc14d':destinationSight||destinationCamera?'#ffd0ab':p.ok?'#baf5d8':'#ffad98').setPosition(Math.max(24,Math.min(W-24,p.destination.x*S)),Math.max(12,p.destination.y*S-15)).setVisible(true);
}
const mobileMapZoom=document.createElement('button');mobileMapZoom.id='mobile-map-zoom';mobileMapZoom.type='button';mobileMapZoom.hidden=true;
mobileMapZoom.textContent='Vista táctica';mobileMapZoom.setAttribute('aria-pressed','false');
el('game').parentElement.append(mobileMapZoom);
const allyLocator=document.createElement('button');allyLocator.id='mobile-ally-locator';allyLocator.type='button';allyLocator.hidden=true;el('game').parentElement.append(allyLocator);
let mobileCameraMode='room',mobileCameraSim=null,mobileRoomTile='',mobileRoomKey='',mobilePressActive=()=>false,mobileRoomTransition=null;
function refreshMobileMapZoom(){
 const hidden=!touchPhone.matches||briefing;
 if(mobileMapZoom.hidden!==hidden)mobileMapZoom.hidden=hidden;
 const zoomed=mobileCameraMode==='room'||view.zoom>1,pressed=String(zoomed);
 mobileMapZoom.setAttribute('aria-pressed',pressed);
 const label=mobileCameraMode==='manual'?'Centrar':zoomed?'Mapa':'Centrar';
 mobileMapZoom.setAttribute('aria-label',mobileCameraMode==='manual'||!zoomed?'Centrar en el operativo':'Ver mapa completo');
 if(mobileMapZoom.textContent!==label)mobileMapZoom.textContent=label;
 mobileMapZoom.dataset.view=label==='Centrar'?'center':'overview';
}
function refreshAllyLocator(){
 const target=touchPhone.matches&&!briefing&&sim.state.phase==='active'&&mobileCameraMode!=='overview'&&!mobileRoomTransition&&!roomCameraLocked()?offscreenAlly(sim.state.agents,sim.state.selected,view,viewportW,viewportH,S):null;
 if(allyLocator.hidden===!!target)allyLocator.hidden=!target;
 if(!target)return;
 const text=target.arrow+' '+target.name;
 if(allyLocator.textContent!==text)allyLocator.textContent=text;
 allyLocator.setAttribute('aria-label','Seleccionar '+target.name+' fuera de encuadre');
}
allyLocator.addEventListener('click',()=>{
 if(allyLocator.hidden||roomCameraLocked()||mobileCameraMode==='overview')return;
 const target=offscreenAlly(sim.state.agents,sim.state.selected,view,viewportW,viewportH,S);
 if(target){mobileCameraMode='room';select(target.index);roomFocus(true);focusGame();}
});
function roomFocus(force=false){
 const a=sim.selection()[0]??sim.state.agents.find(p=>p.hp>0);
 if(!a)return;
 // Quantize the local fallback so a moving actor cannot recenter each frame.
 const point={x:Math.floor(a.x)+.5,y:Math.floor(a.y)+.5},tile=point.x+':'+point.y;
 if(!force&&mobileRoomTile===tile)return;
 mobileRoomTile=tile;
 // Do not jump the camera while the selected actor crosses a doorway.
 if(!force&&sim.cell(Math.floor(a.x),Math.floor(a.y))==='+'&&mobileRoomKey)return;
 const bounds=tacticalRoomBounds(sim.cell,sim.w,sim.h,point);
 const key=JSON.stringify(bounds);
 if(!force&&key===mobileRoomKey)return;
 const hadRoom=!!mobileRoomKey;
 mobileRoomKey=key;
 const next=bounds?cameraModel.fitBounds({left:bounds.left*S,right:bounds.right*S,top:bounds.top*S,bottom:bounds.bottom*S}):cameraModel.zoom(cameraModel.fit(),1.5);
 const fallback=cameraModel.zoom(cameraModel.fit(),1.5);
 const target=next.zoom>1?next:cameraModel.pan(fallback,(a.x*S-fallback.x)*fallback.zoom,(a.y*S-fallback.y)*fallback.zoom);
 if(hadRoom&&!force&&!reducedMotion.matches){
  clearPreview();mobileRoomTransition=beginRoomTransition(view,target);
 }else applyView(target);
}
function roomCameraLocked(){
 return panMode||drag||mobilePressActive()||touchOrders.armed||touchCandidate||lureMode||smokeMode||document.hidden||document.querySelector('dialog[open]')||(sim.state.mode==='turns'&&sim.state.turn.stage!=='player');
}
function advanceMobileRoomTransition(ms){
 if(!mobileRoomTransition)return;
 if(!touchPhone.matches||briefing||mobileCameraSim!==sim||mobileCameraMode!=='room'||sim.state.phase!=='active'){mobileRoomTransition=null;return;}
 const step=stepRoomTransition(mobileRoomTransition,ms,{locked:!!roomCameraLocked(),reduced:reducedMotion.matches});
 if(!step)return;
 mobileRoomTransition=step.transition;paintView(step.view);
}
const desktopCombatCamera=makeCombatCamera();
let desktopCameraSim=null;
let combatShadeGfx,combatShadeKey='',combatShadeOpacity=0;
function clearCombatShade(){
 combatShadeKey='';combatShadeOpacity=0;
 combatShadeGfx?.clear();
 if(el('game').dataset.combatShade!=='false')el('game').dataset.combatShade='false';
}
function advanceCombatShade(bounds,ms){
 if(!combatShadeGfx)return;
 if(bounds){
  const key=JSON.stringify(bounds);
  if(key!==combatShadeKey){
   combatShadeGfx.clear();combatShadeKey=key;
   for(const band of combatShadeBands(bounds,sim.w,sim.h)){
    combatShadeGfx.fillStyle(0x08131d,band.alpha);
    combatShadeGfx.fillRect(band.x*S,band.y*S,band.w*S,band.h*S);
   }
  }
 }
 const active=desktopCombatCamera.focused()&&!!combatShadeKey;
 combatShadeOpacity=stepShadeOpacity(combatShadeOpacity,active,ms,reducedMotion.matches);
 combatShadeGfx.setAlpha(combatShadeOpacity);
 if(!active&&combatShadeOpacity===0&&combatShadeKey)clearCombatShade();
 const value=String(combatShadeOpacity>0);
 if(el('game').dataset.combatShade!==value)el('game').dataset.combatShade=value;
}
// Until the player takes the camera, a wide field opens as large as its rooms
// allow beside the squad cards and keeps the selected operative in view.
function measureInsets(){
 const rect=id=>el(id).getBoundingClientRect(),field=rect('game'),next=panoramic?fieldInsets(field,{squad:rect('squad-hud'),banner:rect('status'),bar:rect('camera-bar')},viewportW/field.width):NO_INSETS;
 if(Object.keys(next).every(k=>Math.abs(next[k]-insets[k])<1))return false;
 insets=next;cameraModel=makeCamera(W,H,viewportW,viewportH,insets);return true;
}
function openField(){
 const a=sim.selection().find(p=>p.hp>0)??sim.state.agents.find(p=>p.hp>0);if(!panoramic||!a)return null;
 return openingView(cameraModel,viewportW,viewportH,insets,rooms,S,a);
}
function advanceOpening(ms){
 if(!panoramic||panMode||drag||openingFor==='manual'||desktopCombatCamera.focused()||desktopCombatCamera.moving())return;
 let fresh=openingFor!==sim;
 if(visualTime-insetsAt>.4||fresh){insetsAt=visualTime;fresh=measureInsets()||fresh;}
 if(fresh){const next=openField();openingFor=sim;if(next){clearPreview();paintView(next);}return;}
 const a=sim.selection().find(p=>p.hp>0);if(!a||view.zoom<=1.04)return;
 const x=followX(view,a.x*S,viewportW,insets,rooms,S),y=followY(view,a.y*S,viewportH,insets,rooms,S);if(Math.abs(x-view.x)<.5&&Math.abs(y-view.y)<.5)return;
 const k=reducedMotion.matches?1:Math.min(1,ms/180);clearPreview();paintView(cameraModel.bound({...view,x:view.x+(x-view.x)*k,y:view.y+(y-view.y)*k}));
}
function advanceDesktopCombatCamera(ms){
 if(touchPhone.matches||briefing||!camera||sim.state.phase!=='active'||sessionLocked()){
  desktopCombatCamera.reset();desktopCameraSim=null;clearCombatShade();el('game').dataset.combatCameraMoving='false';return;
 }
 if(desktopCameraSim!==sim){desktopCombatCamera.reset();desktopCameraSim=sim;openingFor=null;clearCombatShade();}
 if(roomCameraLocked())return;
 const contacts=sim.state.guards.filter(g=>g.hp>0&&(g.engaged||g.mode==='combat')&&squadObservesGuard(sim,g));
 const bounds=combatRoomFrame(sim.cell,sim.w,sim.h,sim.selection(),contacts);
 const target=bounds?cameraModel.fitBounds(Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v*S]))):null;
 const next=desktopCombatCamera.step({view,target,ms,reduced:reducedMotion.matches});
 if(next){clearPreview();paintView(cameraModel.bound(next));}
 el('game').dataset.combatCameraMoving=String(desktopCombatCamera.moving());
 advanceCombatShade(desktopCombatCamera.focused()?bounds:null,ms);
 advanceOpening(ms);
}
function followMobileRoom(){
 if(!touchPhone.matches||briefing||!camera||sim.state.phase!=='active')return;
 if(mobileCameraSim!==sim){mobileCameraSim=sim;mobileCameraMode='room';mobileRoomTile='';mobileRoomKey='';}
 if(mobileCameraMode!=='room'||roomCameraLocked())return;
 roomFocus();
}
mobileMapZoom.addEventListener('click',()=>{
 if(mobileMapZoom.hidden||briefing||!touchPhone.matches)return;
 cancelTouchOrders();setPan(false);
 if(mobileCameraMode==='room'){mobileCameraMode='overview';applyView(cameraModel.fit());}
 else{mobileCameraMode='room';roomFocus(true);}
 lastStatus='';sync();
});
function applyView(next){mobileRoomTransition=null;if(!touchPhone.matches){openingFor='manual';desktopCombatCamera.manual();clearCombatShade();el('game').dataset.combatCameraMoving='false';}clearPreview();paintView(next);}
function paintView(next){view=next;pacer.wake(performance.now());el('game').dataset.cameraCenter=next.x.toFixed(2)+','+next.y.toFixed(2);el('game').dataset.cameraViewport=viewportW+','+viewportH;el('game').dataset.cameraZoom=String(next.zoom);if(camera){camera.setZoom(view.zoom);camera.centerOn(view.x,view.y);}el('zoom-level').textContent=Math.round(view.zoom*100)+'%';el('zoom-in').disabled=view.zoom>=2.5;el('zoom-out').disabled=view.zoom<=1;refreshMobileMapZoom();}
function focusOperatives(){
 if(!desktopHudMedia.matches||!camera||briefing||sessionLocked()||sim.state.phase!=='active'||document.querySelector('dialog[open]'))return;
 const points=sim.selection().filter(a=>a.hp>0).map(a=>({x:a.x*S,y:a.y*S}));
 if(!points.length)return;
 applyView(cameraModel.focusPoints(view,points));focusGame();
}
el('focus-operative').onclick=focusOperatives;
function focusKnownObjective(id){
 if(!(desktopHudMedia.matches||touchPhone.matches)||!camera||briefing||sessionLocked()||document.querySelector('dialog[open]'))return;
 const mark=knownObjectiveLabels(sim).find(p=>p.id===id);
 if(!mark)return;
 focusKnownPoint(mark);
}
function focusKnownPoint(point){
 if(!(desktopHudMedia.matches||touchPhone.matches)||!camera||briefing||sessionLocked()||sim.state.phase!=='active'||document.querySelector('dialog[open]'))return;
 // On touch, suspend room-follow until the player taps Centrar.
 if(touchPhone.matches){mobileCameraMode='manual';setPan(false);}
 applyView(cameraModel.focusPoints(view,[{x:point.x*S,y:point.y*S}]));focusGame();
}
function zoomBy(delta,x,y){if(touchPhone.matches)mobileCameraMode='manual';applyView(cameraModel.zoom(view,view.zoom+delta,x,y));}
function setPan(value){clearPreview();if(value&&touchPhone.matches)mobileCameraMode='manual';if(value&&!touchPhone.matches){openingFor='manual';desktopCombatCamera.manual();clearCombatShade();}panMode=value;drag=null;el('pan').setAttribute('aria-pressed',value);el('game').classList.toggle('panning',value);}
el('zoom-in').onclick=()=>zoomBy(.25);el('zoom-out').onclick=()=>zoomBy(-.25);el('fit').onclick=()=>{if(touchPhone.matches)mobileCameraMode='overview';const whole=cameraModel.fit(),opening=view.zoom===1&&!touchPhone.matches?openField():null;applyView(opening??whole);if(opening)openingFor=sim;};el('pan').onclick=()=>{setPan(!panMode);sync();};
const modeSuffix=()=> (sim.state.mode==='turns'?'.turns':'')+difficultyRecordSuffix(sim.state.difficulty);
const scoreSuffix=()=>modeSuffix()+(sim.operation.extraction==='alternate'?'.alt':'')+(sim.operation.security==='reinforced'?'.high':'');
const classicBestKey=()=> scenario.classicBestKey+modeSuffix();
const globalBestKey=()=> 'tactical-shadowops.'+scenario.id+'.global-best.v1'+scoreSuffix();
const bestKey=()=> opCode===CLASSIC?classicBestKey():'tactical-shadowops.black-envelope.op-best.v1:'+opCode+scoreSuffix();
const intelKey=()=>intelRecordKey(scenario.id,opCode,scoreSuffix());
// A resumed mission owns its saved loadout and remaining resources.
if(briefing){const {record,persisted}=initializeEconomyLicenses(deploymentStorage());restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),record);if(persisted)writeDeployment(deploymentStorage(),sim);}
function readBest(key){try{return Number(deploymentStorage()?.getItem(key))||0;}catch{return 0;}}
function writeBest(key,score){try{deploymentStorage()?.setItem(key,String(score));}catch{}}
function renderCampaignHandoff(prefix,visible=true){
 const handoff=visible?campaignHandoff(campaignRecord):null;
 const node=el(prefix+'-handoff');node.hidden=!handoff;
 if(!handoff)return;
 el(prefix+'-handoff-status').textContent=handoff.recipient?'Destino de las pruebas: '+handoff.label:'Decisión definitiva: ¿a quién entregas las pruebas recuperadas?';
 for(const id of ['cipher','iris'])el(prefix+'-handoff-'+id).hidden=!!handoff.recipient;
 const route=campaignFollowup(campaignRecord);
 let button=el(prefix+'-followup');if(!button){button=document.createElement('button');button.type='button';button.id=prefix+'-followup';button.onclick=openCampaignFollowup;node.append(button);}
 button.hidden=!route||route.completed;button.textContent=route?'Operación de seguimiento: '+route.name:'';
 if(route?.completed)el(prefix+'-handoff-status').textContent+=' · '+route.name+' completada · '+route.score+' pts';
}
function openCampaignFollowup(){
 if(readEconomy(deploymentStorage()).mercenaryFinance?.advance||!confirmWithdrawal())return;
 campaignRecord=readCampaign(deploymentStorage());const route=campaignFollowup(campaignRecord);
 if(!route||route.completed){refreshCampaign();return;}
 const url=launchUrl(launchParams);for(const k of ['op','ex','sec','campaign','stage','sidejob','sidejob_terms'])url.searchParams.delete(k);
 url.searchParams.set('scenario',route.scenario);url.searchParams.set('followup',route.recipient);
 abandoning=true;writeSave();void goToUrl(url.href);
}
function commitCampaignHandoff(recipient){
 const current=readCampaign(deploymentStorage()),choice=chooseCampaignHandoff(current,recipient);
 if(!choice.accepted){campaignRecord=current;refreshCampaign();renderCampaignHandoff('report-campaign',campaignStage!==null);return;}
 if(!window.confirm('La entrega de pruebas es definitiva. ¿Confirmar decisión?'))return;
 if(!writeCampaign(deploymentStorage(),choice.record)){window.alert('No se pudo guardar la decisión.');return;}
 campaignRecord=choice.record;refreshCampaign();renderCampaignHandoff('report-campaign',campaignStage!==null);
}
function refreshSquadStats(){
 const campaign=el('campaign-squad-stats'),panel=el('briefing-squad-stats');
 panel.hidden=false;
 renderSquadServiceStats(campaign.querySelector('[data-squad-stats]'),career,sim.state.agents,{dossier:true,wallet:readEconomy(deploymentStorage())});
 renderSquadServiceStats(panel.querySelector('[data-squad-stats]'),career,sim.state.agents,{dossier:true,wallet:readEconomy(deploymentStorage())});
}
function refreshCampaign(){
 refreshSquadStats();
 renderCampaignHandoff('campaign');
 const next=nextCampaignStage(campaignRecord),done=next===null,cover=campaignCover(campaignRecord,readEconomy(deploymentStorage()));
 const start=el('campaign-start');start.disabled=done;start.textContent=done?'Campaña completada':cover?CAMPAIGN_COVER.action:next===0&&!campaignRecord[0].attempts?'Iniciar campaña':'Continuar campaña';
 el('campaign-status').textContent=cover?CAMPAIGN_COVER.status:'Black Ledger · '+(done?CAMPAIGN_STAGES.length+'/'+CAMPAIGN_STAGES.length+' etapas completadas':next+'/'+CAMPAIGN_STAGES.length+' etapas completadas · '+CAMPAIGN_STAGES[next].name)+(campaignEvidenceLabel(campaignRecord)?' · '+campaignEvidenceLabel(campaignRecord):'');
 el('campaign-exit').hidden=campaignStage===null&&!followupId;el('campaign-exit').textContent=cover?'Abandonar encargo':'Salir de campaña';
 const note=el('briefing-campaign'),logistics=el('briefing-campaign-logistics');note.hidden=campaignStage===null&&!followupId&&!sideSelection.requested;logistics.hidden=true;logistics.textContent='';note.dataset.campaign='';delete note.dataset.note;
 if(sideSelection.requested){const wallet=readEconomy(deploymentStorage()),closed=sideJob&&sideJobClosure(wallet,sideJob.id);if(briefing&&closed){note.textContent='CONTRATO CERRADO · '+sideJob.client+' · '+sideJob.title+' · '+(closed.success?'Cumplido':'Fallido')+'. Este encargo ya fue liquidado y no puede repetirse. Vuelve a encargos.';return;}const conflict=sideJob&&sideJobConflict(wallet,sideJob.id);if(briefing&&conflict?.chosen){note.textContent=conflict.chosen===sideJob.id?'CONTRATO COMPROMETIDO · Este encargo ya fue desplegado y no se puede repetir.':'OFERTA RETIRADA · Has comprometido el expediente con '+conflict.rival.client+'. Esta oferta ya no está disponible.';return;}const quote=sideJob&&sideJobQuote(wallet,sideJob.id,sideTerms);const fee=!briefing&&wallet.mercenary?.active?.run===economyRun?wallet.mercenary.active.fee:quote?.fee;const advance=wallet.mercenaryFinance?.advance?.id===sideJob?.id?wallet.mercenaryFinance?.advance:null,clash=briefing&&sideJob&&sideJobConflictWarning(sideJob.id);if(sideJob&&fee!=null)renderJobNote(note,{client:sideJob.client,title:sideJob.title,fee,brief:sideJob.brief,terms:[fee+' € contra entrega'+(sideTerms==='negotiated'?' · Tarifa negociada':''),...(advance?['Anticipo recibido: '+advance.amount+' €; pendiente al completar: '+(fee-advance.amount)+' €']:[]),...(clash?[clash]:[])]});else note.textContent='Encargo o condiciones no disponibles para esta operación.';return;}
 if(followupId){const route=campaignFollowup(campaignRecord);note.textContent='BLACK LEDGER · '+route.name+' · '+route.brief;}
 if(campaignStage!==null){const carry=next===campaignStage&&campaignStage>0,health=carry?sim.state.agents.map(a=>operativeCallsign(a)+' '+a.hp+'/'+a.maxHp+' HP').join(' · '):'',resupply=carry&&Object.keys(campaignRecord[campaignStage-1].supplies||{}).length>0;note.dataset.campaign=next===campaignStage?'stage':'warning';note.textContent=cover?'ENCARGO ANÓNIMO · '+CAMPAIGN_COVER.brief:'BLACK LEDGER · Etapa '+(campaignStage+1)+'/'+CAMPAIGN_STAGES.length+' · '+CAMPAIGN_STAGES[campaignStage].brief+(next!==campaignStage?' · Etapa no puntuable para la campaña':'');logistics.hidden=!health&&!resupply;const notes=[];if(health)notes.push(['Médico',health]);if(resupply)notes.push(['Reposición','+12 munición por operativo · +1 botiquín de equipo (según capacidad)']);logistics.replaceChildren(...notes.map(([label,value])=>{const line=document.createElement('span'),tag=document.createElement('strong');tag.textContent=label+': ';line.append(tag,value);return line;}));}
}
function openCampaignStage(){
 if(readEconomy(deploymentStorage()).mercenaryFinance?.advance||!confirmWithdrawal())return;
 campaignRecord=readCampaign(deploymentStorage());const next=nextCampaignStage(campaignRecord);
 if(next===null||campaignLocked(campaignRecord,readEconomy(deploymentStorage()))){refreshCampaign();return;}
 if(!writeCampaign(deploymentStorage(),campaignRecord)){window.alert('No se puede guardar el progreso de campaña en este navegador.');return;}
 const url=launchUrl(launchParams);for(const k of ['op','ex','sec','followup','sidejob','sidejob_terms'])url.searchParams.delete(k);
 url.searchParams.set('scenario',CAMPAIGN_STAGES[next].scenario);url.searchParams.set('campaign',CAMPAIGN_ID);url.searchParams.set('stage',String(next));
 abandoning=true;writeSave();void goToUrl(url.href);
}
function renderCampaignOutcome(report){
 const node=el('report-campaign'),button=el('report-campaign-next');node.hidden=campaignStage===null&&!followupId;button.hidden=true;
 renderCampaignHandoff('report-campaign',false);
 if(followupId){
  campaignRecord=readCampaign(deploymentStorage());
  const result=recordCampaignFollowup(campaignRecord,followupId,scenario.id,report);
  if(!result.accepted){node.textContent='Black Ledger · Seguimiento no puntuable.';return;}
  if(!writeCampaign(deploymentStorage(),result.record)){node.textContent='Black Ledger · No se pudo guardar el seguimiento.';return;}
  campaignRecord=result.record;refreshCampaign();const route=campaignFollowup(campaignRecord);
  if(route.completed)recordCampaignTrust(deploymentStorage(),followupId,economyRun);
  node.textContent='Black Ledger · '+route.name+' · '+(route.completed?'Seguimiento completado':'Seguimiento fallido · Puedes repetirlo');
  renderCampaignHandoff('report-campaign',true);return;
 }
 if(campaignStage===null)return;
 campaignRecord=readCampaign(deploymentStorage());
 const cover=campaignCover(campaignRecord,readEconomy(deploymentStorage())),label=cover?'Encargo anónimo':'Black Ledger';
 const outcome=recordCampaignOutcome(campaignRecord,campaignStage,scenario.id,report,sim.state.agents);
 if(!outcome.accepted){node.textContent=label+' · '+(cover?'Este encargo no modifica el progreso.':'Esta etapa no modifica el progreso de campaña.');return;}
 if(!writeCampaign(deploymentStorage(),outcome.record)){node.textContent=label+' · No se pudo guardar el progreso. Repite '+(cover?'el encargo':'la etapa')+' para registrarla.';return;}
 campaignRecord=outcome.record;refreshCampaign();
 const next=nextCampaignStage(campaignRecord);
 node.textContent=(campaignCover(campaignRecord,readEconomy(deploymentStorage()))?'Encargo anónimo · Encargo fallido · Puedes repetirlo':'Black Ledger · '+(next===null?'Campaña completada · '+CAMPAIGN_STAGES.length+'/'+CAMPAIGN_STAGES.length:outcome.advanced?'Etapa completada · '+next+'/'+CAMPAIGN_STAGES.length+' · Siguiente: '+CAMPAIGN_STAGES[next].name:'Etapa fallida · Puedes repetirla'))+(campaignEvidenceLabel(campaignRecord)?' · '+campaignEvidenceLabel(campaignRecord):'');
 button.hidden=!outcome.advanced||next===null;
 renderCampaignHandoff('report-campaign',next===null);
}
function renderMissionScoreBreakdown(report){
 const anchor=el('report-stats');let panel=el('report-score-breakdown');
 if(!panel){panel=document.createElement('details');panel.id='report-score-breakdown';panel.className='dossier-journal';panel.open=true;anchor.after(panel);}
 const breakdown=missionScoreBreakdown(report);
 const title=document.createElement('summary');title.textContent='Desglose de puntuación · '+breakdown.total+' pts';
 const list=document.createElement('ul');list.setAttribute('aria-label','Componentes de puntuación');
 for(const row of breakdown.rows){
  // A ledger row: the concept, its points aligned right and the reason beneath.
  const li=document.createElement('li'),value=document.createElement('strong'),points=document.createElement('b'),reason=document.createElement('span');
  value.className='score-label';value.textContent=row.label;
  points.className='score-points';points.dataset.sign=row.points>0?'plus':row.points<0?'minus':'zero';points.textContent=(row.points>0?'+':'')+row.points+' pts';
  reason.className='score-detail';reason.textContent=row.detail;li.append(value,points,reason);list.append(li);
 }
 const rank=document.createElement('p');rank.textContent=missionRankExplanation(report);
 panel.replaceChildren(title,list,rank);
}
function currentReconScope(){return reconScope([scenario.id,opCode,extraction,security,difficulty,sim.state.mode,campaignStage,followupId]);}
// The same building for another client is another night.
function prepScope(){const key=currentReconScope();return key&&sideJob?sideJob.id+'|'+key:null;}
function jammerSelection(){return [el('jammer-vega').checked,el('jammer-echo').checked];}
function renderJammerLogistics(wallet){
 const turns=sim.state.mode==='turns',stock=wallet.gadgetStock,selection=jammerSelection();
 el('briefing-jammers').hidden=!turns||!stock.jammers;
 el('jammer-stock-count').textContent=String(stock.jammers);
 const allowed=briefing&&sim.canConfigureArmory();
 const plan=jammerDeploymentPlan(wallet,sim.state.mode,selection);
 el('jammer-selection-status').textContent=plan.ok?plan.quantity+' asignados':'Existencias insuficientes para la selección.';
 if(briefing&&campaignStage===null&&!followupId&&sim.canConfigureArmory())applySupplies(sim.state.agents,wallet.supplies);
 sim.state.agents.forEach((a,i)=>{if(briefing)a.jammers=turns&&plan.ok&&plan.allocation[i]?1:0;});
 return plan;
}
function refreshMercenaryHub(wallet){
 const board=mercenaryBoard(campaignRecord,wallet),rep=wallet.mercenary?.reputation??0,advance=wallet.mercenaryFinance?.advance;
 const status='Fondos: '+wallet.balance+' € · Reputación: '+rep+'/100'+(wallet.mercenaryFinance?.debt?' · Deuda: '+wallet.mercenaryFinance.debt+' €':'')+(isBrute(wallet.mercenary?.conduct)?' · Fama: unos brutos':'')+(isGhostly(wallet.mercenary)?' · Fama: fantasmas':'');
 drawCompanyPlate(el('hub-company-status'),{status,balance:wallet.balance,reputation:rep,debt:wallet.mercenaryFinance?.debt,brute:isBrute(wallet.mercenary?.conduct),ghosts:isGhostly(wallet.mercenary)});
 drawLooseEnd(el('hideout-loose'),looseEnd(wallet));
 {const fresh=morningPaper(wallet),paper=el('hideout-paper');paper.hidden=!fresh;if(fresh)paper.textContent=fresh.paper;el('hideout-archive').hidden=!oldPapers(wallet).length;}
 const letter=el('hideout-letter'),months=wallet.away?0:monthsOwed(wallet);letter.hidden=!months;letter.dataset.months=String(months);letter.textContent=months>1?'Debéis '+months+' meses':'Un sobre de la casera';el('hideout-scene').dataset.lights=!wallet.away&&lightsOut(wallet)?'out':'on';
 const recommendation=recommendedSideJob(wallet);
 drawCall(el('hideout-recommendation-text'),{job:recommendation,advance});
 el('hideout-recommendation-action').hidden=!recommendation&&!advance;
 {const unread=requestMessages(wallet).filter(m=>!m.read).length,label=el('hub-open-comms').querySelector('.dock-text small');if(label)label.textContent=unread?'BBS · '+unread+' sin leer':'BBS';refreshBbs();}
 const chapter=el('hub-chapter'),chapterList=el('hub-chapter-progress');
 const label=board.kind==='main'?(board.cover?'ENCARGO ANÓNIMO':'CAPÍTULO '+String(board.stage+1).padStart(2,'0')+' / '+String(CAMPAIGN_STAGES.length).padStart(2,'0')+' · '+board.title):board.kind==='followup'?'EPÍLOGO · '+board.title:board.kind==='decision'?'DECISIÓN PENDIENTE':'EXPEDIENTE CERRADO';
 chapter.textContent=label;
 el('story-kind').textContent=board.cover?'ENCARGO':'TRAMA PRINCIPAL';
 const transmission=storyDossierCopy(board);
 el('hub-story-transmission').hidden=!transmission;
 if(transmission){el('hub-story-sender').textContent='De: '+transmission.sender;el('hub-story-subtitle').textContent=transmission.subtitle;el('hub-story-message').textContent='«'+transmission.message+'»';}
 const signal=narrativeSignal(wallet);el('hub-narrative-signal').hidden=!signal;
 const comms=hideoutCommsState(signal),commsStatus=el('hideout-comms-status');
 el('hub-hideout-panel').dataset.commsState=comms.state;
 if(commsStatus.textContent!==comms.label)commsStatus.textContent=comms.label;
 commsStatus.hidden=!comms.label;
 if(signal){el('hub-signal-status').textContent=signal.status;el('hub-signal-title').textContent=signal.title;el('hub-signal-message').textContent=signal.message;el('hub-signal-action').textContent=signal.action;}
 const chapterStamp=JSON.stringify(campaignRecord.map(row=>!!row.completed));
 if(chapterList.dataset.stamp!==chapterStamp){chapterList.dataset.stamp=chapterStamp;chapterList.replaceChildren(...CAMPAIGN_STAGES.map((stage,i)=>{const item=document.createElement('li'),done=!!campaignRecord[i]?.completed,current=board.kind==='main'&&board.stage===i;item.dataset.state=done?'complete':current?'current':'locked';item.textContent=String(i+1).padStart(2,'0')+' · '+(done||current?stage.name:'Clasificado');if(current)item.setAttribute('aria-current','step');return item;}));}
 // Nobody has called yet: the set is on and there is only noise. No names, no hints.
 el('story-dossier').toggleAttribute('data-unheard',!!board.locked);el('story-dossier').toggleAttribute('data-cover',!!board.cover);el('story-title').textContent=board.locked?'Sin mensajes':board.cover?CAMPAIGN_COVER.title:'Black Ledger';
 el('hub-story-brief').textContent=board.locked?QUIET_RADIO:board.brief|| (board.kind==='decision'?'Decide a quién entregar las pruebas recuperadas.':'Expediente principal cerrado.');
 el('campaign-start').disabled=board.kind!=='main'||!!board.locked||!!advance;
 const followup=el('campaign-followup');if(followup)followup.disabled=!!advance;
}
let companyBriefingPanel=null,companyChoice=null;
function companyDeploymentRequest(){
 const stored=readCompanyBriefing(deploymentStorage());
 if(stored===null)return null;
 if(!stored.ok||!companyChoice||stored.revision!==companyChoice.companyRevision)return false;
 const ids=companyChoice.selectedIds,lease=readEconomy(deploymentStorage()).temporaryHire;
 if(lease&&(lease.jobId!==sideJob?.id||!ids.includes(lease.serviceId)))return false;
 if(new Set(ids).size!==2||!ids.every(id=>stored.candidates.some(candidate=>candidate.serviceId===id))||
    !sim.state.agents.every((agent,i)=>attributeServiceIdentity(agent)===ids[i]))return false;
 return {companyRevision:stored.revision,selectedIds:[...ids]};
}
function renderCompanyBriefing(anchor){
 const stored=readCompanyBriefing(deploymentStorage());
 if(stored===null){if(companyBriefingPanel)companyBriefingPanel.hidden=true;return;}
 if(!companyBriefingPanel){
  const fieldset=document.createElement('fieldset');fieldset.id='company-briefing-lineup';fieldset.className='briefing-note';
  const legend=document.createElement('legend');legend.textContent='Quién sale';fieldset.append(legend);
  for(let i=0;i<2;i++){
   const label=document.createElement('label'),select=document.createElement('select');
   select.id='company-seat-'+i;label.htmlFor=select.id;select.setAttribute('aria-label','Plaza '+(i+1));label.append(select);fieldset.append(label);
   select.onchange=()=>{
    if(!briefing||!companyChoice)return;
    companyChoice.selectedIds[i]=select.value||null;renderEconomyBalance();sync();
   };
  }
  const status=document.createElement('p');status.id='company-briefing-status';status.setAttribute('role','status');fieldset.append(status);
  const history=document.createElement('p');history.id='company-pair-history';history.hidden=true;fieldset.append(history);
  anchor.after(fieldset);companyBriefingPanel=fieldset;
 }
 companyBriefingPanel.hidden=!briefing;
 if(!briefing)return;
 companyBriefingPanel.disabled=!stored.ok;
 if(!stored.ok){companyChoice=null;el('company-briefing-status').textContent='No se puede comprobar la plantilla de la compañía.';el('company-pair-history').hidden=true;return;}
 if(!companyChoice||companyChoice.companyRevision!==stored.revision)companyChoice={companyRevision:stored.revision,selectedIds:[...stored.selectedIds]};
 const ids=companyChoice.selectedIds,lease=readEconomy(deploymentStorage()).temporaryHire;
 if(lease&&sideJob?.id===lease.jobId&&!ids.includes(lease.serviceId))ids[1]=lease.serviceId;
 for(let i=0;i<2;i++){
  const select=el('company-seat-'+i);
  select.replaceChildren(new Option('Elige operativo',''),...stored.candidates.map(row=>{
   const option=new Option(row.alias+(lease?.serviceId===row.serviceId?' · por encargo':''),row.serviceId);
   option.disabled=row.serviceId===ids[1-i];
   return option;
  }));
  select.value=ids[i]??'';
 }
 const valid=new Set(ids).size===2&&ids.every(id=>stored.candidates.some(row=>row.serviceId===id));
 el('company-briefing-status').textContent=valid?'':'Elige dos operativos distintos.';
 const history=el('company-pair-history'),historyText=valid?companyPairLabel(companyPairSummary(ids,career)):'';el('company-briefing-lineup').title=historyText;
 if(history.textContent!==historyText)history.textContent=historyText;
 history.hidden=!historyText;
 if(valid&&sim.state.agents.some((agent,i)=>attributeServiceIdentity(agent)!==ids[i])){
  sim.state.agents.forEach((agent,i)=>{agent.serviceId=ids[i];});refreshPreparationCareer(sim);refreshBriefingCrew();
 }
}
function renderHeistBriefing(){
 let tips=[];try{tips=missionHeists(readEconomy(deploymentStorage()));}catch{}
 el('briefing-heist-row').hidden=!tips.length;
 el('briefing-heist').textContent=tips.map(h=>'Encargo de '+brokerById(h.broker).name+': aquí alguien lleva una '+h.label+'. Localizadlo, reducidlo y registrad el cuerpo.').join(' ');
}
const updateCrewPurses=mountCrewPurses();
// What the trip takes off the fee, next to the button that starts it. It
// follows the guns in hand: small ones are cheap to hide.
let billStamp='';
function renderDeployBill(){
 const host=el('deploy-bill');if(!host)return;
 const wallet=sideJob&&briefing?readEconomy(deploymentStorage()):null,quote=wallet&&sideJobQuote(wallet,sideJob.id,sideTerms);
 const items=quote?expenseItems(sideJob,jobExpenses(sideJob,carriedGuns(captureDeployment(sim)),{...quote,wallet,away:wallet.away?.city}),changerName(sideJob,wallet)):[],stamp=JSON.stringify([quote,items,carriedGuns(captureDeployment(sim)),wallet?.papers??null]);if(stamp===billStamp)return;billStamp=stamp;
 const risk=sideJob&&wallet&&quote&&!wallet.away?stopChance(sideJob,carriedGuns(captureDeployment(sim)),heatIn(wallet.mercenary,sideJob),crewCraft(deploymentStorage()),papersWorn(wallet),masksWorn(wallet)):0,who=sideJob&&wallet&&quote&&!wallet.away&&jobRoute(sideJob)?.watch>0?papersButton(wallet,id=>{choosePapers(deploymentStorage(),id);renderDeployBill();document.querySelector('#deploy-bill .papers-button')?.focus();}):null,bill=items.length>0||risk>0;
 host.hidden=!bill;const row=(label,value,cls='')=>{const n=document.createElement('span');n.className=cls;const b=document.createElement('b');b.textContent=value+' €';n.append(label+' ',b);return n;};
 host.replaceChildren(...(bill?[(()=>{const n=row('Paga',quote.fee),theirs=inTheirMoney(sideJob,quote.fee);if(theirs)n.title='El cliente paga '+theirs;return n;})(),...items.map(i=>{const n=row(i.label,'−'+-i.credits,'bill-cost');if(i.label==='Aduanas')n.title=carriedGuns(captureDeployment(sim)).map(id=>weaponDefinition(id).name+' · '+gunBribe(id,jobRoute(sideJob).watch)+' €').join('\n');return n;}),row('Os quedan',quote.fee+items.reduce((n,i)=>n+i.credits,0),'bill-net'),...(risk?[(()=>{const n=document.createElement('span');n.className='bill-risk';const b=document.createElement('b');b.textContent=risk+' %';n.title='Probabilidad de que os paren por el camino';n.append('Control ',b);return n;})()]:[]),...(who?[who]:[])]:[]));
}
function renderEconomyBalance(){
 renderDeployBill();
 renderHeistBriefing();
 const anchor=el('briefing-operation');let line=el('briefing-credits');
 if(!line){line=document.createElement('p');line.id='briefing-credits';line.className='briefing-note';anchor.after(line);}
 const wallet=readEconomy(deploymentStorage()),finance=wallet.mercenaryFinance,extra=''+(finance?.debt?' · Deuda: '+finance.debt+' €':'')+(finance?.advance?' · Anticipo: '+finance.advance.amount+' €':'');
 renderFunds(line,wallet.balance,extra);
 updateCrewPurses(wallet.balance);
 renderCompanyBriefing(line);refreshBriefingCrew();
 renderTemporaryHire(line,{wallet,job:sideJob,visible:briefing&&!selectingMission,quote:id=>quoteTemporaryHire(deploymentStorage(),id,sideJob?.id),sign:(id,expected)=>{const result=signTemporaryHire(deploymentStorage(),id,sideJob?.id,expected);if(result.accepted){companyChoice=null;renderEconomyBalance();sync();}return result;},cancel:()=>{const result=cancelTemporaryHire(deploymentStorage());if(result.accepted){companyChoice=null;renderEconomyBalance();sync();}return result;}});
 refreshMercenaryHub(wallet);
 renderReconnaissance(line,{wallet,key:currentReconScope(),state:sim.state,city:jobRoute(sideJob)?.city??null,allowed:briefing&&deploymentRosterReady(),buy:(key,tier)=>{
  if(!briefing||selectingMission||!deploymentRosterReady()||key!==currentReconScope())return {accepted:false,reason:'stale'};
  const result=buyReconnaissance(deploymentStorage(),key,tier);renderEconomyBalance();return result;
 }});
 renderPreparations(line,{wallet,key:prepScope(),sim,job:sideJob,visible:briefing&&!!sideJob&&!wallet.away,allowed:briefing&&deploymentRosterReady(),buy:(key,id)=>{
  if(!briefing||selectingMission||!deploymentRosterReady()||key!==prepScope())return {accepted:false,reason:'stale'};
  const result=buyPreparation(deploymentStorage(),key,id);renderEconomyBalance();return result;
 }});
 let audit=el('briefing-stock-audit');
 if(!audit){audit=document.createElement('p');audit.id='briefing-stock-audit';audit.className='briefing-note';audit.setAttribute('role','status');line.after(audit);}
 const rosterReady=deploymentRosterReady(),status=rosterReady?deploymentStockStatus(wallet.equipmentUnits,captureDeployment(sim)):{ok:false,message:!withdrawalRecovery.ok||hasPendingWithdrawal(deploymentStorage())?'Retirada pendiente de recuperación. Recarga para comprobar los datos antes de desplegar.':'Plantilla no disponible o modificada. Recarga para comprobar su estado antes de desplegar.'};
 audit.hidden=!briefing||status.ok;
 const message=briefing?status.message:'';
 if(audit.textContent!==message)audit.textContent=message;
 renderBriefingRounds(wallet,audit);
 const gadgetPlan=renderJammerLogistics(wallet);const deploy=el('deploy-squad');const contractReady=sideJobAllowed(wallet),closed=briefing&&sideJob&&(sideJobClosure(wallet,sideJob.id)||sideJobConflict(wallet,sideJob.id)?.chosen);deploy.hidden=!!closed;el('briefing-go').hidden=!!closed;refreshBriefingCrew();el('briefing-back').textContent=closed?'Volver a encargos':'Volver a misiones';const siteLock=currentScenarioLock(wallet);renderScenarioLocks(wallet);deploy.disabled=briefing&&(legacyRealtimeBlocked||!status.ok||!gadgetPlan.ok||!contractReady||!!siteLock);deploy.title=briefing?(siteLock?freeOperationLockLabel(siteLock):!contractReady?'Encargo no disponible o anticipo pendiente: consulta tus encargos':!status.ok?status.message:!gadgetPlan.ok?'Revisa las existencias de inhibidores':''):'';
}
// Loads chosen in this briefing, per weapon. Touching one magazine fixes all
// current loads, so freeing good rounds never shifts them to another weapon.
// A weapon swap starts that weapon afresh. The weapon touched is also
// remembered as its operative's preference for the next briefings.
const chosenMagazineLoads=new Map();
const loadKey=need=>need.index+':'+need.key+':'+need.weapon;
function chosenLoads(needs){return needs.map(need=>chosenMagazineLoads.get(loadKey(need))??null);}
function rememberedLoads(needs){try{return patternsFor(gameStorage(),needs);}catch{return needs.map(()=>null);}}
function renderMagazineLoaderPanel(wallet,needs){
 const squad=document.querySelector('.briefing-squad');if(!squad)return;
 let host=el('briefing-magazines');if(!host){host=document.createElement('div');host.id='briefing-magazines';host.className='briefing-magazines';squad.after(host);}
 renderMagazineLoaders(host,{fittings:briefing?deskFittings():null,needs,stock:wallet.ammoStock,chosen:chosenLoads(needs),patterns:rememberedLoads(needs),names:sim.state.agents.map(operativeCallsign),enabled:briefing,onChange:(i,load,current)=>{needs.forEach((need,k)=>chosenMagazineLoads.set(loadKey(need),k===i?load:current[k]));try{writePattern(gameStorage(),needs[i],load);}catch{}renderEconomyBalance();},onForget:i=>{chosenMagazineLoads.delete(loadKey(needs[i]));try{writePattern(gameStorage(),needs[i],null);}catch{}renderEconomyBalance();}});
}
// The pockets of each operative, filled straight from the warehouse.
const GIVE_REPLIES={sealed:'Con la operación en marcha ya no se cambia.','last-weapon':'Alguien se quedaría sin arma.'};
function renderKitBeltPanel(wallet){
 const squad=document.querySelector('.briefing-squad'),assignments=briefing?carriedSerials(sim,wallet):null;if(!squad)return;
 let host=el('briefing-belts');if(!host){host=document.createElement('div');host.id='briefing-belts';host.className='briefing-belts';squad.after(host);}
 host.hidden=!assignments;if(!assignments)return;
 const names=sim.state.agents.map(operativeCallsign),ready=()=>briefing&&sim.canConfigureArmory();
 renderKitBelts(host,{wallet,...kitBelts(sim.state.agents,wallet,assignments,names),names,open:ready(),
  give:(serial,seat)=>{const result=ready()?giveWeapon(sim,readEconomy(deploymentStorage()),seat,serial):{ok:false,reason:'sealed'};tone(result.ok?300:125);if(result.ok)armoryOptions.onChange();return result.ok?'':GIVE_REPLIES[result.reason]??'No se puede cambiar esa arma ahora.';},
  draw:(id,seat)=>{const result=ready()?changeBlade(deploymentStorage(),id,seat):{accepted:false,reason:'deployed'};tone(result.accepted?300:125);if(result.accepted)renderEconomyBalance();return result.accepted?'':'No disponible ahora.';},
  wear:(id,seat)=>{const result=ready()?changeArmor(deploymentStorage(),'wear',id,seat):{accepted:false,reason:'deployed'};tone(result.accepted?300:125);if(result.accepted)renderEconomyBalance();return result.accepted?'':ARMOR_REPLIES[result.reason]??'No disponible ahora.';}});
}
// The briefing says what each caliber will deploy with from the warehouse.
function renderBriefingRounds(wallet,anchor){
 let line=el('briefing-rounds');if(!line){line=document.createElement('p');line.id='briefing-rounds';line.className='briefing-note';line.setAttribute('role','status');anchor.after(line);}
 const needs=briefing&&drawsWarehouseRounds()?deploymentRoundNeeds(sim.state.agents,sim.state.difficulty,planMagazines(sim.state.agents,wallet,carriedSerials(sim,wallet)).plan):[];
 renderMagazineLoaderPanel(wallet,needs);renderKitBeltPanel(wallet);
 const allocated=planLoads(wallet.ammoStock,needs,chosenLoads(needs),rememberedLoads(needs)).allocated,rows=deploymentRoundSummary(needs,allocated),dry=unarmedOperatives(needs,allocated);
 renderRoundChips(line,{dry,rows});
 loadedRounds=[];needs.forEach((need,i)=>{if(need.key==='primary')loadedRounds[need.index]=allocated?.[i]??0;});refreshBriefingCrew();
}
// Browser automation checks flows, not luck: with this tab flag set, rounds
// never jam. Players never set it.
function reliableAmmoForAutomation(){try{return sessionStorage.getItem('tactical-shadowops.reliable-ammo.v1')==='1';}catch{return false;}}
// Ordinary operations and a campaign's first stage draw from the warehouse;
// later stages run on what the campaign carried. Rounds return home unless a
// campaign continues with them.
function drawsWarehouseRounds(){return campaignStage===null||campaignStage===1;}
function returnsWarehouseRounds(report){return campaignStage===null||report?.success!==true||campaignStage>=CAMPAIGN_STAGES.length;}
function settleFieldMission(report,contract){
 const before=readEconomy(deploymentStorage());
 const bound=sideJobSettlement({...report,ballisticSite:scenario.id,...(returnsWarehouseRounds(report)?{roundsCarried:carriedRoundsEvidence(sim.state.agents)}:{}),jammerRecovery:jammerRecoveryEvidence(sim.state),lootedJammers:lootedJammerRecovery(sim.state),recoveredArmor:recoverableArmor(sim.state),pocketCash:pocketedCash(sim.state)+drawerCash(sim.state),valuables:[...pocketedValuables(sim.state),...drawerValuables(sim.state)],...(policeOutcome(sim.state)?{police:policeOutcome(sim.state)}:{}),...(sideJob?{mercenaryWounds:report.success?captureCampaignWounds(sim.state.agents,report):captureFailedWounds(sim.state.agents)}:{})},sideJob);
 const company=before.personnelDeployment?.companyRevision!==undefined;
 const evidence=company?{...bound.report,operation:sim.operation.label,personnelCasualties:(report.serviceLosses??[]).map(row=>row.serviceId)}:bound.report;
 const result=settleEconomyRun(deploymentStorage(),economyRun,evidence,contract,bound.context,sim.state.agents);
 return {before,result};
}
function renderMissionPayment(report,contract,committed){
 const {before,result}=committed;
 let line=el('report-credits');if(!line){line=document.createElement('p');line.id='report-credits';el('report-best').after(line);}
 const bill=result.accepted&&result.payment.items.length>0;
 line.textContent=result.accepted?(bill?'Saldo: '+result.record.balance+' €':(report.success?'Sin financiación externa: vende el material recuperado en el mercado negro':'Sin pago por operación fallida')+' · Saldo: '+result.record.balance+' €'):'Pago no registrado · Saldo: '+result.record.balance+' €';
 let gadgetLine=el('report-jammer-recovery');if(!gadgetLine){gadgetLine=document.createElement('p');gadgetLine.id='report-jammer-recovery';line.after(gadgetLine);}
 gadgetLine.hidden=!(result.accepted&&result.recoveredJammers>0);gadgetLine.textContent=gadgetLine.hidden?'':'Inhibidores intactos devueltos al almacén: '+result.recoveredJammers;
 let roundsLine=el('report-rounds-returned');if(!roundsLine){roundsLine=document.createElement('p');roundsLine.id='report-rounds-returned';gadgetLine.after(roundsLine);}
 roundsLine.hidden=!(result.accepted&&result.returnedRounds>0);roundsLine.textContent=roundsLine.hidden?'':'Munición devuelta al almacén: '+result.returnedRounds+(result.returnedRounds===1?' cartucho':' cartuchos');
 const unmet=unmetContractRequirements(sideJob,report);
 if(sideJob&&result.accepted&&report.success&&unmet.length)line.textContent='Extracción conseguida · Contrato incumplido: '+unmet.join('; ')+'. Sin remuneración contractual; conserva el saqueo extraído. · Saldo: '+result.record.balance+' €';
 if(report.casingsRecovered)line.textContent+=' · Casquillos recogidos: '+report.casingsRecovered;
 if(sideJob&&result.accepted)line.textContent+=' · Reputación: '+result.record.mercenary.reputation+'/100';
 renderReportBill(line,bill?result.payment.items:[]);
 let forensic=el('report-ballistic-evidence');if(!forensic){forensic=document.createElement('p');forensic.id='report-ballistic-evidence';forensic.className='briefing-note';line.after(forensic);}
 const cases=result.accepted?(result.record.ballisticEvidence??[]).filter(row=>row.run===economyRun):[];forensic.hidden=!cases.length;forensic.textContent=casingNote(cases,economyRun,row=>{const gun=result.record.weaponInstances.items.find(g=>g.serial===row.serial);return (gun?.identified!==false&&gun?(gun.nickname||weaponDefinition(gun.model).name):'Arma recuperada')+' #'+row.serial;});
 let disposal=el('report-away-disposal');if(!disposal){disposal=document.createElement('button');disposal.id='report-away-disposal';disposal.type='button';disposal.textContent='Deshacerse de armas antes de salir';disposal.onclick=openAwayDisposal;line.after(disposal);}disposal.hidden=!(result.accepted&&result.record.away);
 el('report-payment-metric').textContent=result.accepted?'+'+result.payment.total+' €':'—';
 let loot=el('report-salvage');if(!loot){loot=document.createElement('p');loot.id='report-salvage';loot.setAttribute('role','status');line.after(loot);}
 loot.hidden=!report.salvage?.length;
 const vests=result.accepted&&report.success?recoverableArmor(sim.state):[];
 if(vests.length)roundsLine.textContent=[roundsLine.textContent,'Protección recuperada: '+vests.map(v=>armorGear(v.kind).name+' ('+v.condition+' %)').join(', ')].filter(Boolean).join(' · ');
 if(vests.length)roundsLine.hidden=false;
 loot.textContent=loot.hidden?'':(report.success?(result.accepted?'Equipo recuperado en almacén: ':'Recuperación no registrada: '):'Equipo perdido sin extracción: ')+collectedSalvageDisplay(sim.state);
 const kept=report.success&&result.accepted?sim.state.guards.filter(g=>heistStatus(g)==='taken'):[];
 if(kept.length)line.textContent+=' · '+kept.map(g=>'Encargo de '+brokerById(g.heist.broker).name+': tenéis la '+weaponDefinition(g.heist.model).name+'. Entregádsela en el mercado negro').join(' · ');
 renderReportSalvage(loot,sim.state,report.success&&result.accepted);
 const transmission=contractOutcomeTransmission(before,result,sideJob?.id,economyRun);
 const met=result.accepted?newBrokers(before,result.record):[];
 const node=el('report-contract-transmission');
 node.hidden=!transmission;
 node.dataset.outcome=transmission?(transmission.success?'success':'failure'):'';
 el('report-contract-transmission-title').textContent=transmission?.title??'';
 el('report-contract-transmission-message').textContent=transmission?.message??'';
 renderNewFaces(el('report-met'),met);
 for(const id of ['report-rounds-returned','report-salvage-value','report-salvage-carriers']){const node=el(id);if(node)el('report-contributions').before(node);}
 renderEconomyBalance();
 return transmission;
}
// A field dossier: derive every displayed outcome from the completed run.
function renderFieldOverview(report){
 const state=sim.state;
 const squad=el('report-squad');
 squad.replaceChildren(...state.agents.map((a,i)=>{
  const li=document.createElement('li'),portrait=document.createElement('span'),copy=document.createElement('div'),name=document.createElement('strong'),status=document.createElement('small'),hp=document.createElement('span'),bar=document.createElement('progress');
  const {percent,condition,label}=reportOperativeCondition(a,report.success,{aborted:report.aborted===true,mortal:reportIsMortal});
  portrait.id='report-portrait-'+i;portrait.className='report-portrait';portrait.setAttribute('aria-hidden','true');
  renderReportPortrait(portrait,a);
  name.textContent=operativeCallsign(a);status.textContent=label;
  hp.className='report-hp';hp.textContent=percent+'%';
  bar.max=100;bar.value=percent;bar.setAttribute('aria-label','Salud de '+operativeCallsign(a));
  li.dataset.condition=condition;
  copy.append(name,status,bar);li.append(portrait,copy,hp);return li;
 }));
 const rows=[
  state.plan?planResult(state,report.success):state.eliminateAll?['Zona',report.success?'Despejada':'Quedan '+state.guards.filter(g=>g.hp>0).length+' rivales',report.success]:[state.rescueOnly?state.rescue?.name??'Informante':'Expediente',state.rescueOnly?reportRescueStatus(state.rescue,report.success):report.success?'Asegurado':state.carrier!==null?'Se quedó por el camino':'Se quedó allí',report.success],
  ...(state.intel&&!intelHidden(state)?[['Intel · '+state.intel.room,report.intelSecured?'Obtenida':state.intel.collected?'Recuperada en campo':intelExpired(state)?'Caducada':'Se quedó allí',report.intelSecured]]:[]),
  ['Extracción',report.success?'Confirmada':'No completada',report.success],
  ...(report.duel?.faces??(report.face?[report.face]:[])).map(f=>[faceById(f.id).name,FACE_WORDS[f.end],f.end!=='up']),
  ...(state.surrenders?[['Se rindieron',state.surrenders+(state.surrenders===1?' rival':' rivales'),true]]:[]),
  ...(state.keycards?[['Tarjeta de acceso','Recuperada',true]]:[])
 ];
 el('report-objectives').replaceChildren(...rows.map(([label,value,ok])=>{
  const li=document.createElement('li'),title=document.createElement('span'),status=document.createElement('strong');
  title.textContent=label;status.textContent=(ok?'✓ ':'— ')+value;
  li.dataset.complete=String(ok);li.append(title,status);return li;
 }));
}
// The report is shown over a still-rendered field. Keep covered controls
// out of keyboard navigation without changing the report's layout.
const coveredReportControls=new Set();
function setReportBackground(report,covered){
 if(!covered){
  for(const node of coveredReportControls)node.inert=false;
  coveredReportControls.clear();return;
 }
 for(const node of report.parentElement.children){
  if(node===report||node.inert)continue;
  node.inert=true;coveredReportControls.add(node);
 }
}
let reportIsMortal=false;
function showReport(){
 if(reported||sim.state.phase==='active')return;
 const report=missionReport(sim.state);reported=true;
 const oldRemark=el('report-companion-remark');if(oldRemark)oldRemark.remove();
 const contract=contractOutcome(sim,report);
 const company=readEconomy(deploymentStorage()).personnelDeployment?.companyRevision!==undefined;
 // Hired hands can die for good; Vega and Echo always wake up in the infirmary.
 reportIsMortal=company;
 const committed=settleFieldMission(report,contract);
 if(company&&!committed.result.accepted){
  el('report-title').textContent='Liquidación de personal pendiente';
  el('report-credits').textContent='No se registraron pago, bajas ni progresión. El guardado original se conserva.';
  const debrief=el('report'),title=el('report-title');
  debrief.dataset.settlementPending='true';
  el('report-resume-save').hidden=false;
  debrief.querySelector('.report-actions').inert=true;
  debrief.hidden=false;
  setReportBackground(debrief,true);
  debrief.querySelector('.report-body').scrollTop=0;
  title.tabIndex=-1;title.focus({preventScroll:true});
  return;
 }
 let bbsNotice=el('report-bbs-notice');if(!bbsNotice){bbsNotice=document.createElement('p');bbsNotice.id='report-bbs-notice';bbsNotice.className='briefing-note';el('report-credits').after(bbsNotice);}
 const messages=committed.result.accepted?requestMessages(committed.result.record).filter(m=>m.requested+1===committed.result.record.settled):[];bbsNotice.hidden=!messages.length;bbsNotice.textContent=messages.length?'Portátil BBS · '+messages.length+' respuesta'+(messages.length===1?'':'s')+' de los brokers. '+messages.map(m=>(m.found?'OK':'KO')+' · '+m.label).join(' · '):'';
 const previous=readBest(bestKey()),globalPrevious=Math.max(sim.operation.extraction==='standard'&&sim.operation.security==='standard'?readBest(classicBestKey()):0,readBest(globalBestKey()));
 const best=bestScore(previous,report),globalBest=bestScore(globalPrevious,report);
 if(report.success){writeBest(bestKey(),best);writeBest(globalBestKey(),globalBest);}
 if(report.intelSecured)writeBest(intelKey(),1);
 el('report-title').textContent=missionReportTitle(report);
 el('report-rank').textContent=report.success?report.rank:'Sin rango';
 el('report-rank').dataset.unranked=String(!report.success);
 el('report-score').textContent=report.score+' pts';
 el('report-full-details').open=false;
 el('report-time-metric').textContent=clockFace(insideSeconds(sim.state))+' dentro';
 const operativeRows=operativeContributions(sim.state,report);
 // Report actual HP; the scoring ledger separately uses normalized health.
 const squadHealth=operativeRows.reduce((total,row)=>total+row.health,0);
 const squadMaxHealth=operativeRows.reduce((total,row)=>total+row.maxHealth,0);
 const squadHealthLabel=squadHealth+'/'+squadMaxHealth+' HP';
 el('report-health-metric').textContent=squadHealthLabel;
 el('report-alert-metric').textContent=report.peak+'%';
 renderMissionScoreBreakdown(report);
 el('report-stats').textContent=(difficultyLabel(difficulty)?difficultyLabel(difficulty)+' · ':'')+report.seconds+' s · Salud del equipo '+squadHealthLabel+' · Disparos '+report.shots+(report.filmed?' · Caras grabadas '+report.filmed:'')+(report.prints?' · Huellas '+report.prints:'')+crew(' · Vigilantes fuera de combate ')+report.neutralized+(report.takedowns?' (derribos '+report.takedowns+')':'')+' · Cuerpos descubiertos '+report.bodiesFound+(report.alarm?' · Alarma general':'')+' · Pico de detección '+report.peak+'%'+(report.ghost?' · Fantasma +100':'');
 el('report-best').textContent='Operación '+sim.operation.label+' · récord '+best+(report.success&&report.score>previous?' · Nuevo récord':'')+' · Mejor global: '+globalBest;
 const intelReport=el('report-intel');intelReport.hidden=!report.intelAvailable;intelReport.textContent=report.intelSecured?'Intel secundaria asegurada · Distinción obtenida':'Intel secundaria no asegurada'+(readBest(intelKey())?' · Distinción previa conservada':'');
 const transmission=renderMissionPayment(report,contract,committed);const result=recordContractOutcome(contractRecord,contract),contactDebrief=contractContactDebrief(contractRecord,result.record,contract);contractRecord=result.record;writeContractRecord(deploymentStorage(),contractRecord);const contractNode=el('report-contract');contractNode.textContent='Contrato opcional · '+contract.name+' · '+(contract.fulfilled?'Cumplido':'No cumplido')+(result.first?' · Primera vez':'')+(result.collection?' · Nueva distinción: Maestro de contratos':'')+ ' · '+contractRecordLabel(contractRecord,contract.id)+(contactDebrief?' · '+contactDebrief:'');contractNode.dataset.fulfilled=String(contract.fulfilled);
 const contributions=el('report-contributions');
 contributions.replaceChildren(...operativeRows.map(o=>{
  const li=document.createElement('li'),name=document.createElement('strong'),detail=document.createElement('span');
  name.textContent=o.name;detail.textContent=o.health+'/'+o.maxHealth+' HP · '+(o.facts.join(' · ')||'Sin otras acciones destacadas registradas');
  li.append(name,detail);return li;
 }));
 renderNightBack(el('report-full-details'),{state:sim.state,report,nameOf:operativeCallsign,portrait:renderReportPortrait});
 renderMedals(report);
 renderCareerGains(report,committed.result);
 renderCampaignOutcome(report);
 const contracted=!!sideJob;
 const story=campaignStage!==null||!!followupId;
 const debrief=el('report');
 delete debrief.dataset.settlementPending;
 el('report-resume-save').hidden=true;
 debrief.querySelector('.report-actions').inert=false;
 debrief.dataset.context=contracted?'contract':story?'campaign':'free';
 debrief.dataset.outcome=(contracted?(transmission?.success===true):report.success)?'success':'failure';
 el('report-summary').textContent=missionReportSummary(report,transmission?.success);
 el('report-advice').textContent=missionReportAdvice(report,{contracted,contractSuccess:transmission?.success});
 const wtf=ghostRemark(report,scenario.id,committed.result?.record?.settled);
 if(wtf){const node=document.createElement('p'),who=document.createElement('strong');node.id='report-ghost-remark';who.textContent=wtf.speaker+': ';node.append(who,wtf.text);el('report-advice').after(node);}
 const remark=wtf?null:fieldCompanionRemark(sim.state,report,committed.result,{mortal:reportIsMortal});
 if(remark){
  const node=document.createElement('p');node.id='report-companion-remark';node.className=el('report-advice').className;node.dataset.event=remark.event;
  const speaker=document.createElement('strong');speaker.textContent=remark.speaker+': ';
  node.append(speaker,document.createTextNode('«'+remark.text+'»'));el('report-advice').after(node);
 }
 {const site=el('report-site'),shot=site.childElementCount?null:sitePhoto(scenario.id);if(shot)site.replaceChildren(shot);site.hidden=!site.childElementCount;}
 el('report-context').textContent=contracted?sideJob.client.toUpperCase()+' · '+sideJob.title:story?(campaignCover(campaignRecord,readEconomy(deploymentStorage()))?CAMPAIGN_COVER.report:'BLACK LEDGER · INFORME DE CAMPO'):'OPERACIÓN LIBRE · INFORME DE CAMPO';
 el('retry').hidden=contracted||story;
 el('retry-new').hidden=contracted||story||fixedScenario;
 const exit=el('report-missions');
 exit.textContent=contracted?(debrief.dataset.outcome==='success'?'Cobrar y volver':'Volver'):story?'Volver a la base':'Elegir otro escenario';
 el('report-settlement-title').textContent=el('report-salvage-items')&&!el('report-salvage-items').hidden?'Equipo recuperado · Liquidación':contracted?'Liquidación del contrato':story?'Balance de la misión':'Balance de la operación';
 debrief.dataset.tone=!report.success||debrief.dataset.outcome==='failure'?'failure':report.ghost?'ghost':report.clean?'clean':'compromised';
 renderFieldOverview(report);
 debrief.hidden=false;
 vanScene(getawayScene(report,scenario.id,economyRun),true);
 // The hour the crew went in, by the clock of that town.
 const began=wallClock(ZONES[jobSite(sideJob)?.city]??HOME_ZONE,startedAt(committed.result.record,sideJob,sim.state.startedAt??Date.now()));
 if(committed.result.accepted)keepLastNight(deploymentStorage(),lastNight(report,{scenario:scenario.id,job:sideJob,run:committed.result.record.settled,police:!!sim.state.police?.arrived,witnesses:streetWitnesses(sim.state.guards),at:pressDay(began),time:clockTime(began),trail:committed.result.record.mercenary?.trail}));
 setReportBackground(debrief,true);
 debrief.querySelector('.report-body').scrollTop=0;
 // Announce the result before the next action. A repeated Enter after
 // confirming withdrawal must not immediately dismiss the settlement.
 const title=el('report-title');title.tabIndex=-1;title.focus({preventScroll:true});
}
// Distinctions earned this mission; the ones never earned before on this map are marked new.
function renderMedals(report){
 const key='tactical-shadowops.medals.v1:'+(sim.scenario||'black-envelope'),store=deploymentStorage();let owned=[];
 try{owned=JSON.parse(store?.getItem(key)||'[]');if(!Array.isArray(owned))owned=[];}catch{owned=[];}
 const list=el('report-medals'),medals=report.medals||[];
 list.replaceChildren(...medals.map(m=>{const li=document.createElement('li'),name=document.createElement('strong'),detail=document.createElement('span');name.textContent=m.name;detail.textContent=m.detail;li.title=m.detail;li.dataset.medal=m.id;li.dataset.new=String(!owned.includes(m.id));li.append(name,detail);return li;}));
 list.hidden=!medals.length;
 try{store?.setItem(key,JSON.stringify([...new Set([...owned,...medals.map(m=>m.id)])]));}catch{}
}

function renderCareerGains(report,settlement){
 const list=el('report-career');
 const out=commitSettledCareer(deploymentStorage(),sim.state,report,sim.operation.label,economyRun,settlement);
 if(!out.accepted){const li=document.createElement('li');li.textContent=out.reason==='storage'?'No se pudo guardar la progresión de esta operación.':'Progresión no registrada: liquidación no aceptada.';list.replaceChildren(li);return;}
 career=out.career;refreshSquadStats();
 list.replaceChildren(...out.gains.map(g=>{const li=document.createElement('li'),name=document.createElement('strong'),detail=document.createElement('span');name.textContent=g.name+' · '+g.rank+(g.promoted?' ▲ ascenso':'');detail.textContent=(g.share===0?yawn(career?.[g.name]?.missions??0)+' ':'')+'+'+g.xp+' XP ('+g.total+' total)'+(g.practised.length?' · Ha practicado: '+g.practised.join(', '):'')+(g.unlocked.length?' · Perk: '+g.unlocked.join(', '):'')+(g.decorations.length?' · Condecoración: '+g.decorations.map(d=>d.name).join(', '):'');li.append(name,detail);if(g.promoted)li.dataset.promoted='true';return li;}));
}
function tone(freq=420){if(!effectsOn())return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(.05*effectsLevel(),audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(g);g.connect(effectsOutput(audio));o.start();o.stop(audio.currentTime+.13);}catch{}}
let dossierIndex=0;
const armoryOptions={getSim:()=>sim,getIndex:()=>dossierIndex,getWallet:()=>readEconomy(deploymentStorage()),getChoices:()=>captureDeployment(sim),onChange:()=>{writeDeployment(deploymentStorage(),sim);renderEconomyBalance();clearPreview();sync();}};
const armoryView=createArmoryView(armoryOptions);
const armorPicker=createArmorPicker({anchor:el('armory-list'),getWallet:armoryOptions.getWallet,getSeat:()=>dossierIndex,getNames:()=>sim.state.agents.map(operativeCallsign),change:(action,id,value)=>changeArmor(deploymentStorage(),action,id,value),onChange:renderEconomyBalance});
const SPARE_REPLIES={'none-left':'No queda ninguno de ese modelo. Saca el de otra igual en el almacén o compra más.','belt-full':'No le caben más.','no-magazine':'Esa va con balas sueltas.'};
// The three places beside each gun on the deployment desk.
function deskFittings(){
 const wallet=readEconomy(deploymentStorage()),carried=carriedSerials(sim,wallet),owned=ownedParts(wallet);if(!carried)return null;
 return (index,key)=>{const a=sim.state.agents[index],slot=a?.loadout.slots[key],serial=carried[a?.name]?.[key];if(!slot?.weapon||!serial)return null;
  return {stamp:[slot.accessory??null,owned,serial],node:()=>createFittings({model:slot.weapon,name:weaponDefinition(slot.weapon).name,fitted:slot.accessory??null,owned,open:sim.canConfigureArmory(),plan:id=>mountPlan(sim,readEconomy(deploymentStorage()),serial,id),
   mount:(id,off)=>{const done=sim.canConfigureArmory()&&mountOnWeapon(sim,readEconomy(deploymentStorage()),serial,id,off);tone(done?.ok?300:125);if(done?.ok)armoryOptions.onChange();}})};};
}
const loadoutBoard=(()=>{
 const wallet=()=>readEconomy(deploymentStorage()),open=()=>briefing&&sim.canConfigureArmory();
 const done=(result,replies=GIVE_REPLIES)=>{tone(result.ok?300:125);if(result.ok)armoryOptions.onChange();return result.ok||result.reason==='unchanged'?'':replies[result.reason]??'No se puede cambiar ahora.';},sealed={ok:false,reason:'sealed'};
 return createLoadoutBoard({host:el('dossier-armory'),getSim:()=>sim,getIndex:()=>dossierIndex,getNames:()=>sim.state.agents.map(operativeCallsign),getWallet:wallet,getChoices:armoryOptions.getChoices,getAssignments:w=>carriedSerials(sim,w),
  figure:squadFigureUrl,turnTo:index=>{dossierIndex=index;updateDossier();},
  give:(serial,seat,key)=>done(open()?giveWeapon(sim,wallet(),seat,serial,key):sealed),stow:(seat,key)=>done(open()?stowWeapon(sim,wallet(),seat,key):sealed),
  wear:(id,seat)=>{const result=open()?changeArmor(deploymentStorage(),'wear',id,seat):{accepted:false,reason:'deployed'};if(result.accepted)renderEconomyBalance();tone(result.accepted?300:125);return result.accepted?'':ARMOR_REPLIES[result.reason]??'No disponible ahora.';},
  draw:(id,seat)=>{const r=open()?changeBlade(deploymentStorage(),id,seat):{accepted:false};if(r.accepted)renderEconomyBalance();tone(r.accepted?300:125);return r.accepted?'':'No se puede cambiar ahora.';},
  cupboard:seat=>{const w=wallet(),shares=normalizeSupplies(w.supplies),jammers=jammerSelection();return [...(w.gloves?[{id:'gloves',name:GLOVES.name,note:GLOVES.note,held:normalizeMasks(w.gloves).seats[seat]?1:0,left:masksLeft(w.gloves)}]:[]),...(w.masks?[{id:'mask',name:MASK.name,note:MASK.note,held:normalizeMasks(w.masks).seats[seat]?1:0,left:masksLeft(w.masks)}]:[]),...SUPPLY_IDS.map(id=>({id,name:SUPPLIES[id].name,held:shares[seat][id],left:suppliesLeft(w.supplies,id)})),...(w.gadgetStock?.jammers?[{id:'jammer',name:'Inhibidor',held:jammers[seat]?1:0,left:w.gadgetStock.jammers-jammers.filter(Boolean).length}]:[])];},
  supply:(seat,id,delta)=>{
   if(!open())return 'Con la operación en marcha ya no se cambia.';
   if(id==='jammer'){const box=el(seat?'jammer-echo':'jammer-vega'),mate=el(seat?'jammer-vega':'jammer-echo');if(delta>0&&box.checked)return 'Con uno le basta.';box.checked=delta>0;if(box.checked&&mate.checked&&wallet().gadgetStock.jammers<2)mate.checked=false;keepJammers();renderEconomyBalance();sync();tone(300);return '';}
   const r=id==='mask'||id==='gloves'?changeMask(deploymentStorage(),seat,delta>0,id==='gloves'?'gloves':'masks'):changeSupply(deploymentStorage(),seat,id,delta);if(r.accepted){renderEconomyBalance();sync();}tone(r.accepted?300:125);return r.accepted?'':'No queda más.';},
  partPlan:(serial,id)=>mountPlan(sim,wallet(),serial,id),mount:(serial,id,off)=>done(open()?mountOnWeapon(sim,wallet(),serial,id,off):sealed),
  spare:(seat,key,delta)=>{const w=wallet();return done(open()?changeSpares(sim,w,carriedSerials(sim,w),seat,key,delta):sealed,{...GIVE_REPLIES,...SPARE_REPLIES});}});
})();
function openCaseJob(id,terms='standard'){if(!briefing||legacyRealtimeBlocked)return;const wallet=readEconomy(deploymentStorage()),advance=wallet.mercenaryFinance?.advance,active=wallet.mercenary?.active;const resuming=active?.id===id&&(active.terms??'standard')===terms;const job=(resuming?SIDE_JOBS:sideJobOffers(wallet)).find(j=>j.id===id);if(!job||(!resuming&&(active||!sideJobQuote(wallet,id,terms)))||advance&&(advance.id!==id||terms!=='standard'))return;abandoning=true;writeSave();void goToUrl(sideJobLaunchUrl(launchUrl(launchParams).href,job,terms));}
const nexoServices=createNexoServices(el('fixer-market'),{openStory:()=>openStory(),
 getWallet:armoryOptions.getWallet,
 allowed:()=>briefing&&sim.canConfigureArmory()&&el('fixer-market').open,
 openMain:kind=>{if(briefing&&!readEconomy(deploymentStorage()).mercenaryFinance?.advance){if(kind==='followup')openCampaignFollowup();else openCampaignStage();}},
 chooseHelix:(run,choice,label)=>{if(!briefing||!el('fixer-market').open||!window.confirm(label+'\n¿Confirmar decisión permanente?'))return {accepted:false};return commitHelixChoice(deploymentStorage(),run,choice);},
 getRecovery:()=>{const storage=deploymentStorage(),lost=lostContractRecoveryStatus(storage);return lost.reason==='save-present'?corruptContractRecoveryStatus(storage):lost;},
 grantAdvance:(id,issued)=>{if(!briefing||legacyRealtimeBlocked||!el('fixer-market').open)return {accepted:false};return acceptSideJobAdvance(deploymentStorage(),id,issued);},
 cancelAdvance:()=>{if(!briefing||!el('fixer-market').open)return {accepted:false};if(!window.confirm('¿Cancelar anticipo? Se devolverá el dinero disponible y el resto quedará como deuda.'))return {accepted:false};return cancelSideJobAdvance(deploymentStorage());},
 recoverAdvance:run=>{if(!briefing||legacyRealtimeBlocked||!el('fixer-market').open)return {accepted:false};const storage=deploymentStorage(),lost=lostContractRecoveryStatus(storage),recovery=lost.reason==='save-present'?corruptContractRecoveryStatus(storage):lost;if(!recovery.available||recovery.run!==run)return {accepted:false};if(!window.confirm((recovery.corrupt?'¿Archivar el guardado dañado y cerrar la misión como fallida? Se conservará una copia del archivo original.':'¿Cerrar la misión perdida como fallida?')+' Perderás reputación y no podrás repetir el contrato.'+(recovery.amount?' El anticipo se convierte en deuda.':'')))return {accepted:false};return recovery.corrupt?recoverCorruptContract(storage,run):recoverLostContract(storage,run);},
 openSide:(id,terms='standard')=>{if(el('fixer-market').open)openCaseJob(id,terms);},
 onChange:()=>{renderEconomyBalance();sync();}
});
let journalSignature='';
function renderDossierJournal(entries,name){
 const signature=JSON.stringify([name,entries]);if(signature===journalSignature)return;journalSignature=signature;
 const list=el('dossier-journal-list');list.replaceChildren(...entries.map(e=>{
  const li=document.createElement('li'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent='#'+e.mission+' · '+e.operation;li.dataset.success=String(e.success);
  detail.textContent=(e.success?(e.clean?'Extracción limpia':'Completada'):e.aborted?(e.casualty===true?'Retirada · Baja registrada':e.casualty===false?'Retirada · Superviviente':'Retirada · Estado no registrado'):'Fallida')+' · '+(e.mode==='turns'?'Turnos':'Tiempo real')+(e.difficulty?' · '+(difficultyLabel(e.difficulty)||'Normal'):'')+' · +'+e.xp+' XP · '+(e.promoted?'Ascenso a ':'')+e.rank+(e.decorations.length?' · '+e.decorations.map(id=>SERVICE_DECORATIONS.find(d=>d.id===id)?.name).filter(Boolean).join(', '):'');
  li.append(title,detail);return li;
 }));el('dossier-journal-empty').hidden=entries.length>0;
}
function squadFigureUrl(a){return assetUrl(import.meta.env.BASE_URL+'art/crew/'+squadArtKey(a)+'_figure.webp')+'?dossier';}
function updateDossier(){const dialog=el('operative-dossier');if(!dialog.open)return;const a=sim.state.agents[dossierIndex];if(!a)return;
 if(!dialog.style.getPropertyValue('--field-tarp'))dialog.style.setProperty('--field-tarp','url("'+assetUrl(import.meta.env.BASE_URL+'art/gear/tarp-v1.webp')+'")');
 dressFigure(dialog.querySelector('.inventory-anatomy svg'),squadFigureUrl(a));
 renderBelongings(el('field-belongings'),sharedBelongings({keycards:sim.state.keycards,aside:setAsideRounds(a.loadout).map(r=>({caliber:r.caliber,name:r.caliber,count:r.rounds,art:caliberImage(r.caliber)}))}));
 for(const key of ['primary','secondary']){const slot=a.loadout.slots[key];renderFieldGun(el('inventory-'+key),isUnidentifiedSlot(slot)?null:slot?.weapon,(sprite,model)=>mountRackDisplayArt(sprite,rackVisualIdentity(model),0,0,slotCondition(slot),slot?.serial,slot?.accessory),slot?.accessory);}
 renderCarriedLoot(el('dossier-carried-loot'),sim.state,a,{preview:(id,key)=>briefing?null:sim.previewLootAccessory(id,dossierIndex,key),use:(id,key)=>inventoryAction('equip',dossierIndex,()=>sim.useLootAccessory(id,dossierIndex,key)),previewWeapon:(id,key)=>briefing?null:sim.previewLootWeapon(id,dossierIndex,key),useWeapon:(id,key)=>inventoryAction('equip',dossierIndex,()=>sim.useLootWeapon(id,dossierIndex,key)),previewRestore:key=>briefing?null:sim.previewRestoreStowed(key,dossierIndex),restore:key=>inventoryAction('equip',dossierIndex,()=>sim.restoreStowed(key,dossierIndex))});renderDiscardControls(el('dossier-carried-loot'),(group,id)=>briefing?null:sim.previewDiscardLoot(group,id,dossierIndex),(group,id)=>{if(!briefing&&sim.previewDiscardLoot(group,id,dossierIndex).ok&&window.confirm('¿Abandonar una unidad? No se recuperará al extraer.'))inventoryAction('equip',dossierIndex,()=>sim.discardLoot(group,id,dossierIndex));});const recipientIndex=sim.state.agents.findIndex((other,i)=>i!==dossierIndex&&other.hp>0&&!other.downed);renderTransferControls(el('dossier-carried-loot'),{recipient:briefing?null:sim.state.agents[recipientIndex],preview:(group,id)=>sim.previewTransferLoot(group,id,recipientIndex,dossierIndex),transfer:(group,id)=>inventoryAction('equip',dossierIndex,()=>sim.transferLoot(group,id,recipientIndex,dossierIndex))});renderContainerOrganizer(el('inventory-container-organizer'),sim.state,a,{preview:(uid,target)=>briefing?null:sim.previewContainerMove(uid,target,dossierIndex),move:(uid,target)=>inventoryAction('equip',dossierIndex,()=>sim.moveContainerItem(uid,target,dossierIndex)),previewUse:()=>briefing?null:sim.previewMedkit(dossierIndex),consume:uid=>inventoryAction('heal',dossierIndex,()=>sim.useMedkit(dossierIndex,uid))});if(dialog.dataset.panel==='armory'){armoryView.refresh();armorPicker.refresh();loadoutBoard.refresh();}const put=(id,value)=>{const node=el('dossier-'+id);if(node.textContent!==value)node.textContent=value;};put('name',operativeCallsign(a));put('health',a.hp+'/'+a.maxHp);put('ap',sim.state.mode==='turns'?a.ap+'/'+a.apMax+' AP'+(a.overwatch?' · '+AP_COST.overwatch+' reservados':''):'Tiempo real');put('state',operativeState(a,sim.state.mode));put('stance',a.crouch?'Sigilo / agachado':'De pie');put('exposure',Math.round(a.exposure*100)+'%');put('objective',sim.state.carrier===dossierIndex?'En posesión':'No');const service=operativeCareer(career,a),rank=rankFor(service.xp);renderDossierJournal(service.journal,operativeCallsign(a));put('difficulty-records',difficultyServiceSummary(service).map(r=>r.label+': '+r.successes+'/'+r.attempts+(r.successes?' · Récord '+r.bestScore:'')).join('\n')||'Sin dificultad registrada todavía');put('rank',rank.name);put('specialization',operativeSpecialization(a.skills));const training={service,identity:attributeServiceIdentity(a),allowed:briefing&&!personnelResumeBlocked&&sim.canConfigureArmory(),buy:(identity,id,expected)=>{if(!briefing||personnelResumeBlocked||!sim.canConfigureArmory()||!deploymentRosterReady()||identity!==attributeServiceIdentity(sim.state.agents[dossierIndex]))return {accepted:false,reason:'stale'};const result=spendCareerXp(deploymentStorage(),identity,id,expected);if(result.accepted){career=result.career;refreshPreparationCareer(sim);refreshSquadStats();sync();}return result;}};renderAttributeTraining(el('dossier-character-stats'),training);renderServiceFile(el('dossier-file'),{...training,skills:a.skills,name:operativeCallsign(a),photo:()=>portraitCopy(a,320),story:personnelIdentity({serviceId:campaignServiceIdentity(a),name:operativeCallsign(a)}),photoKey:founderPortrait(a)?.dataset.portraitArt??''});put('perks',PERKS.filter(p=>a.perks.includes(p.id)).map(p=>p.name+' ('+p.effect+')').join(' · ')||'Ninguno (primer perk al ascender a Agente)');put('xp',service.xp+' XP · '+promotionPreviewLabel(service.xp));put('missions',service.successes+'/'+service.missions+' completadas');put('service-withdrawals',String(service.withdrawals));put('service-withdrawal-casualties',String(service.withdrawalCasualties));put('service-takedowns',String(service.takedowns));put('service-revives',String(service.revives));put('service-extractions',String(service.carryExtractions));put('service-hacks',String(service.hacks));const decorations=serviceDecorations(service);put('decorations',decorations.map(d=>d.name).join(' · ')||'Sin condecoraciones');el('dossier-decorations').title=decorations.map(d=>d.description).join(' · ');for(const {id} of SKILLS)put('skill-'+id,skillBenefit(id,a.skills));for(const [id,key] of [['shots','shots'],['dealt','damageDealt'],['taken','damageTaken'],['neutralizations','neutralizations'],['healing','healing'],['reloads','reloads']])put(id,String(a.record[key]));const weapon=activeWeapon(a.loadout),summary=weaponDisplaySummary(a.loadout.slots[a.loadout.activeSlot],weapon,a.perks.includes('hawk-eye')?1:0);el('dossier-damage').replaceChildren(summary.damage==='???'?summary.damage:damageFigure(weapon.damage,slotCondition(a.loadout.slots[a.loadout.activeSlot])));put('range',summary.range);put('weapon',summary.name);put('magazine',a.loadout.magazine+'/'+summary.capacity);for(const key of ['primary','secondary']){const slot=a.loadout.slots[key],definition=accessorySlotStats(slot),button=el('equip-'+key),equip=sim.previewEquip(key,dossierIndex);const card=el('inventory-'+key),active=a.loadout.activeSlot===key&&!!definition,meter=el('dossier-'+key+'-meter');card.dataset.active=String(active);card.dataset.empty=String(!definition);card.dataset.category=isUnidentifiedSlot(slot)?'unknown':definition?.category||'empty';renderInventoryAccessory(card,slot);renderInventoryWeaponArt(card,slot);renderFieldWeaponIdentity(card,briefing?null:fieldWeaponIdentity(fieldWeaponIdentities,economyRun,a,key));renderInventorySlotStats(card,slot);put(key,equipmentSlotLabel(slot));put(key+'-state',!definition?'Vacía':active?'En uso':'Reserva');put(key+'-ammo',definition?slot.magazine+'/'+(isUnidentifiedSlot(slot)?'???':definition.capacity)+' · '+slot.reserve+' reserva':'');meter.hidden=!definition||isUnidentifiedSlot(slot);meter.max=definition?.capacity||1;meter.value=slot.magazine;button.disabled=briefing||!equip?.ok;button.textContent=!definition?'Vacía':a.loadout.activeSlot===key?'Equipada':'Equipar'+(sim.state.mode==='turns'?' · 1 AP':'');button.title=({empty:'Ranura vacía',equipped:'Ya equipada',reserved:'Cancela Overwatch primero',budget:'AP insuficientes',pause:'Pausa para cambiar de arma'}[equip?.reason]||'Cambiar arma');}put('reserve',String(a.loadout.reserve));put('medkits',String(a.loadout.medkits));put('jammers',String(a.jammers||0));el('inventory-jammer').hidden=sim.state.mode!=='turns';put('jammer-status',a.jammers>0?'Cámara · 2 AP · 3 turnos':'Sin inhibidores');const kit=sim.previewMedkit(dossierIndex),kitButton=el('dossier-medkit');kitButton.disabled=briefing||!kit?.ok;put('medkit-status',kit?.ok?'Recupera '+kit.healing+' salud'+(kit.ap?' · '+kit.ap+' AP':''):({empty:'Sin botiquines',healthy:'Salud completa',budget:'AP insuficientes',pause:'Pausa para curarte'}[kit?.reason]||'No disponible'));const reload=el('dossier-reload'),plan=sim.previewReload(dossierIndex);reload.disabled=briefing||!plan?.ok;put('reload-status',plan?.ok?(sim.state.mode==='turns'?'Recarga: '+plan.ap+' AP':'Recarga en pausa'):({full:'Cargador lleno',reserve:'Sin munición de reserva',budget:'AP insuficientes',pause:'Pausa para recargar'}[plan?.reason]||'Recarga no disponible'));const source=founderPortrait(a),target=el('dossier-portrait'),art=source?.dataset.portraitArt??'',sourceId=source?.id??'';put('initial',operativeCallsign(a)[0]);if(target.dataset.source!==sourceId||target.hidden!==!source||target.dataset.portraitArt!==art){target.hidden=!source;el('dossier-initial').hidden=!!source;target.dataset.source=sourceId;target.dataset.portraitArt=art;if(source){const ctx=target.getContext('2d');ctx.clearRect(0,0,112,112);ctx.drawImage(source,0,0);}}}
function setDossierPanel(panel){if(panel==='armory'&&!briefing)panel='inventory';const dialog=el('operative-dossier');dialog.dataset.panel=panel;el('dossier-section').textContent={stats:dialog.dataset.origin==='hideout'?'HISTORIAL DE SERVICIO':'FICHA DE OPERATIVO',inventory:'EQUIPAMIENTO',armory:'EQUIPAMIENTO'}[panel];el('dossier-armory').hidden=panel!=='armory';for(const key of ['stats','inventory','armory'])el('dossier-tab-'+key).setAttribute('aria-pressed',String(key===panel));if(panel==='armory'){armoryView.refresh();loadoutBoard.clear();loadoutBoard.refresh();}}
function openDossier(index,panel,origin='field'){dossierIndex=index;clearPreview();const dialog=el('operative-dossier');dialog.dataset.origin=origin;dialog.dataset.funds=String(!!briefing);setDossierPanel(panel);dialog.showModal();updateDossier();}
for(const i of [0,1]){el('dossier-'+i).onclick=()=>openDossier(i,'inventory');el('stats-'+i).onclick=()=>openDossier(i,'stats');}
for(const panel of ['stats','inventory','armory'])el('dossier-tab-'+panel).onclick=()=>setDossierPanel(panel);
function inventoryAction(kind,index,commit){if(briefing)return false;clearPreview();const ok=commit();if(ok)actionFeedback.start(sim.state.agents[index],kind,visualTime);tone(ok?(kind==='heal'?440:330):125);sync();return ok;}
for(const key of ['primary','secondary'])el('equip-'+key).onclick=()=>inventoryAction('equip',dossierIndex,()=>sim.equip(key,dossierIndex));
mountMedkitArt(el('dossier-medkit').closest('.inventory-consumable')?.querySelector('.inventory-item-icon'));
el('dossier-medkit').onclick=()=>inventoryAction('heal',dossierIndex,()=>sim.useMedkit(dossierIndex));
el('dossier-reload').onclick=()=>inventoryAction('reload',dossierIndex,()=>sim.reload(dossierIndex));
const briefingView=createBriefingView(el,{onMap:renderEntries});
// Where the crew goes in, chosen on the plan. A plan made from another door is void.
function renderEntries(canvas=el('briefing-map')){
 const entries=briefing&&!selectingMission?entryPoints(sim,scenario.rooms):[];
 renderEntryPicker(canvas,{entries,current:entryOf(sim),home:sim.exit,word:entryWord(sim),allowed:deploymentRosterReady(),pick:id=>{
  if(!briefing||selectingMission||!chooseEntry(sim,id,scenario.rooms))return;
  infiltrationPlans.delete(sim);planButton.textContent='Plan de infiltración';briefingView.redraw();tone(420);
 }});
}
const infiltrationPlans=new WeakMap();
const planButton=document.createElement('button');planButton.type='button';planButton.id='briefing-plan';planButton.textContent='Plan de infiltración';
el('briefing-map').closest('figure').append(planButton);
planButton.onclick=()=>{if(briefing&&!selectingMission)openInfiltrationPlanner(sim,contractRecord,infiltrationPlans.get(sim),plan=>{infiltrationPlans.set(sim,plan);planButton.textContent='Plan preparado';});};
const planOrderButton=document.createElement('button');planOrderButton.type='button';planOrderButton.id='follow-infiltration-plan';planOrderButton.textContent='Seguir plan';planOrderButton.hidden=true;
el('restart').before(planOrderButton);
planOrderButton.onclick=()=>{const p=pendingPlanWaypoint(sim);if(!briefing&&p&&sim.order(p.x,p.y,false,true)){clearPreview();sync();focusGame();}};
function deploymentRosterReady(){const storage=deploymentStorage();if(!withdrawalRecovery.ok||hasPendingWithdrawal(storage))return false;const choice=companyDeploymentRequest();if(choice!==null)return !!choice;const current=readRoster(storage);return !!loadedRoster&&!!current&&current.revision===loadedRoster.revision&&rosterMatchesMission(sim,current);}
function refreshChangedContractHealth(wallet){applyMercenaryMedical(wallet,sim.state.agents);renderEconomyBalance();sync();window.alert('El estado médico ha cambiado. Revisa la salud de la escuadra y confirma de nuevo el despliegue.');}
// Whoever talks best does the talking.
const crewWit=()=>Math.max(0,...sim.state.agents.filter(a=>a.hp>0).map(a=>a.talk??50));
// Before anything else back at base: the road home, when somebody is looking.
el('hideout-paper').onclick=()=>{const day=papersHere().fresh,story=tellDay(day);if(story)openNewspaper(story,{done:()=>{foldPaper(deploymentStorage(),readEconomy(deploymentStorage()).settled,day);el('hideout-paper').hidden=true;el('hideout-archive').hidden=false;el('open-contract-board')?.focus?.();}});};
el('hideout-archive').onclick=()=>openPressDrawer(oldPapers().map(tellDay));
el('hideout-loose').onclick=()=>openLooseEnd(looseEnd(readEconomy(deploymentStorage())),{decide:(id,choice)=>{const made=decideLooseEnd(deploymentStorage(),id,choice);tone(made.accepted?300:125);return made;},done:()=>{renderEconomyBalance();lastStatus='';sync();el('open-contract-board')?.focus?.();}});
el('hideout-letter').onclick=()=>openRentLetter({read:()=>readEconomy(deploymentStorage()),pay:(months,cost)=>{const r=settleRent(deploymentStorage(),months,cost);tone(r.accepted?300:125);renderEconomyBalance();sync();},done:()=>{lastStatus='';sync();}});
function policeAtTheDoor(record,then){
 const facts=raidFacts(record);if(!facts.due)return hunterBelow(record,then);
 openRaid({facts,balance:record.balance,settle:(choice,saved)=>{const r=settleRaid(deploymentStorage(),record.settled,choice,saved);tone(r.accepted?300:125);return r;},done:()=>{restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),readEconomy(deploymentStorage()));writeDeployment(deploymentStorage(),sim);renderEconomyBalance();lastStatus='';sync();showBase();then();}});return true;
}
// Somebody waits in the street: shown once each time he gets closer, and
// again whenever the crew looks out of the window.
function hunterBelow(record,then=()=>{},asked=false){
 const facts=huntFacts(record);if(!facts||!asked&&!facts.news||document.getElementById('hunt'))return false;
 openHunt({facts,balance:record.balance,settle:choice=>{const r=settleHunt(deploymentStorage(),record.settled,choice);tone(r.accepted?300:125);return r;},done:()=>{renderEconomyBalance();lastStatus='';sync();showBase();then();}});return true;
}
el('whereabouts').addEventListener('click',e=>{if(e.target.closest?.('.crew-news'))el('open-personnel-selection').click();else if(e.target.closest?.('.hunt-warning'))hunterBelow(readEconomy(deploymentStorage()),()=>{},true);});
function openAwayDisposal(){
 const w=readEconomy(deploymentStorage());if(!w.away||w.issued!==w.settled||document.getElementById('away-disposal'))return;
 const dialog=document.createElement('dialog');dialog.id='away-disposal';dialog.className='heat-city-dialog';const title=document.createElement('h2');title.textContent='Deshacerse del hierro · '+w.away.city;const form=document.createElement('div'),selected=new Set();
 const dispose=document.createElement('button'),close=document.createElement('button'),contact=document.createElement('button'),sell=document.createElement('button'),offer=document.createElement('p'),broker=brokerIn(w.away.city,w);let called=false;
 const traced=new Set(w.mercenary?.traced??[]),guns=w.weaponInstances?.items??[],price=()=>guns.filter(g=>selected.has(g.serial)).reduce((sum,g)=>sum+contactPrice({...g,traced:traced.has(g.serial)}),0);
 const refresh=()=>{dispose.disabled=!selected.size;sell.disabled=!selected.size;sell.hidden=!called;offer.hidden=!called;offer.textContent=called?broker.name+' ofrece '+price()+' € por las armas seleccionadas. Entrega en persona.':'';};
 for(const gun of guns){const row=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.onchange=()=>{if(check.checked)selected.add(gun.serial);else selected.delete(gun.serial);refresh();};row.append(check,document.createTextNode(' '+(gun.nickname||weaponDefinition(gun.model).name)+' #'+gun.serial));row.style.display='block';form.append(row);}
 const commit=trade=>{if(!window.confirm(trade?'¿Entregar estas armas al contacto por '+price()+' €?':'¿Abandonar estas armas definitivamente?'))return;const r=discardAwayWeapons(deploymentStorage(),[...selected],trade);if(r.accepted){if(briefing){restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),r.record);writeDeployment(deploymentStorage(),sim);sync();}renderEconomyBalance();dialog.close();}};
 dispose.type=close.type=contact.type=sell.type='button';dispose.textContent='Tirar al río';close.textContent='Cerrar';sell.textContent='Entregar al contacto';close.onclick=()=>dialog.close();dispose.onclick=()=>commit(false);sell.onclick=()=>commit(true);contact.textContent=broker?'Llamar a '+broker.name:'';contact.hidden=!broker;contact.onclick=()=>{called=true;contact.hidden=true;refresh();};refresh();dialog.append(title,form,dispose,contact,offer,sell,close);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();
}
function comeHome(then=()=>{}){
 const record=readEconomy(deploymentStorage());if(!briefing||['homeward','raid','hunt','frame-scene'].some(id=>document.getElementById(id)))return false;
 const scene=record.mercenary?.scene,left=scene?sceneGuns(record):[];
 if(left.length||scene?.gang){openFrameScene({scene,guns:left,blamed:record.mercenary.blamed,gang:()=>{const r=blameGang(deploymentStorage(),scene.run);if(r.accepted&&r.held)blame(deploymentStorage(),scene.run,GANGS[r.gang].name);tone(r.accepted?300:125);return r;},leave:serial=>{const r=leaveAtScene(deploymentStorage(),scene.run,serial);if(r.accepted&&r.held)blame(deploymentStorage(),scene.run,gunOwner(r.gun).name);tone(r.accepted?300:125);return r;},done:()=>{restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),readEconomy(deploymentStorage()));writeDeployment(deploymentStorage(),sim);lastStatus='';sync();if(!comeHome(then))then();}});return true;}
 if(!record.mercenary?.homeward)return policeAtTheDoor(record,then);
 rideHome(record,{craft:crewCraft(deploymentStorage()),papers:id=>choosePapers(deploymentStorage(),id),cross:(dumped,sold)=>{const guns=homewardGuns(readEconomy(deploymentStorage())).filter(g=>!dumped.includes(g.serial)&&!sold?.includes(g.serial)).length,r=crossHome(deploymentStorage(),record.mercenary.homeward.run,dumped,sold);if(r.accepted&&!r.caught&&guns&&markPractised(deploymentStorage(),sim.state.agents,'smuggle'))career=readCareer(deploymentStorage());return r;},done:()=>{restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),readEconomy(deploymentStorage()));writeDeployment(deploymentStorage(),sim);renderEconomyBalance();lastStatus='';sync();then();}});return true;
}
const awayCity=()=>readEconomy(deploymentStorage()).away?.city??null;
let openStory=()=>{},showBase=()=>{};
// Pack, go, and everything on screen belongs to the new town.
function goPlaces(city=null){
 if(!briefing||!selectingMission||document.getElementById('travel')||comeHome())return;
 const record=readEconomy(deploymentStorage()),carried=(record.weaponInstances?.items??[]).filter(i=>weaponHolder(sim,record,i.serial)).map(i=>i.serial);
 openTravel(record,{city,craft:crewCraft(deploymentStorage()),carried,papers:id=>choosePapers(deploymentStorage(),id),meet:meetPatrol,go:(to,serials,parcel,customs={})=>{const r=to?travelTo(deploymentStorage(),to,serials,parcel,{...customs,wit:crewWit()}):travelHome(deploymentStorage(),parcel,customs);
  if(r.accepted){restoreFiniteDeployment(sim,readDeployment(deploymentStorage()),r.record);writeDeployment(deploymentStorage(),sim);renderEconomyBalance();lastStatus='';sync();showBase();setTimeout(()=>{const road=()=>{if(!to)comeHome();};if(r.parcel.lost.length)openedCrate(r.parcel,road);else road();},0);}return r;}});
}
function deploySquad(unarmedAccepted=false,border=null){if(comeHome())return;if(!briefing||selectingMission||el('mission-briefing').dataset.preparationStep!=='equipment')return;if(legacyRealtimeBlocked){window.alert('No se pudo archivar la misión antigua. No se sobrescribirá.');return;}if(!deploymentRosterReady()||!deploymentStockStatus(readEconomy(deploymentStorage()).equipmentUnits,captureDeployment(sim)).ok){renderEconomyBalance();return;}const infiltration=infiltrationPlans.get(sim);if(infiltration&&(!sim.canConfigureArmory()||!infiltrationEntryClear(sim,infiltration))){window.alert('El plan de infiltración no puede aplicarse. Revisa las posiciones de entrada.');return;}const wallet=readEconomy(deploymentStorage()),gadgetPlan=jammerDeploymentPlan(wallet,sim.state.mode,jammerSelection());if(!gadgetPlan.ok||!sideJobAllowed(wallet)||currentScenarioLock(wallet)){renderEconomyBalance();return;}if(sideJob&&!mercenaryMedicalMatches(wallet,sim.state.agents)){refreshChangedContractHealth(wallet);return;}if(sideJob?.plan?.unarmed&&carriedGuns(captureDeployment(sim)).length){window.alert('En la puerta cachean a los invitados. Dejad las armas en casa.');return;}const warning=sideJob&&sideJobConflictWarning(sideJob.id);if(warning&&unarmedAccepted!==true&&!window.confirm(warning+' ¿Confirmar despliegue?'))return;const roundNeeds=drawsWarehouseRounds()?deploymentRoundNeeds(sim.state.agents,sim.state.difficulty,planMagazines(sim.state.agents,wallet,carriedSerials(sim,wallet)).plan):[],roundPlan=planLoads(wallet.ammoStock,roundNeeds,chosenLoads(roundNeeds),rememberedLoads(roundNeeds));const unarmed=unarmedOperatives(roundNeeds,roundPlan.allocated,drawsWarehouseRounds()?sim.state.agents:[]);if(unarmed.length&&unarmedAccepted!==true){confirmUnarmed(unarmed,()=>deploySquad(true));return;}
 const wit=crewWit(),craft=crewCraft(deploymentStorage()),stop=sideJob&&!border&&!wallet.away?borderStop(sideJob,carriedGuns(captureDeployment(sim)),wallet.issued+1,{fee:sideJobQuote(wallet,sideJob.id,sideTerms).fee,wit,craft,heat:heatIn(wallet.mercenary,sideJob),cover:papersWorn(wallet),masks:masksWorn(wallet),gloves:glovesOdd(wallet,jobSite(sideJob)?.city)}):null;if(stop){if(!document.getElementById('border-stop'))meetPatrol(stop,choice=>{if(choice==='talk')markPractised(deploymentStorage(),sim.state.agents,'talk',{next:true});if(carriedGuns(captureDeployment(sim)).length)markPractised(deploymentStorage(),sim.state.agents,'smuggle',{next:true});deploySquad(true,choice);});return;}
 chosenMagazineLoads.clear();const arranged=prepScope(),launch=beginEconomyRunWithStock(deploymentStorage(),roundPlan.selection,wallet.issued,captureDeployment(sim),gadgetPlan.quantity,gadgetPlan.allocation,sideJob?{id:sideJob.id,scenario:sideJob.scenario,terms:sideTerms,craft,...(border?{border:{choice:border,wit}}:{})}:undefined,sideJob?mercenaryMedicalStamp(wallet):undefined,companyDeploymentRequest()||undefined);if(!launch.accepted){if(launch.reason==='medical-stale'){refreshChangedContractHealth(launch.record);return;}window.alert('No se pudo reservar el equipo para la operación. Revisa el almacén y el guardado.');return;}if(infiltration)applyInfiltrationPlan(sim,infiltration);if(sideJob){applyErrands(sim,wallet,sideJob);applyPrep(sim,wallet,arranged);}sim.state.agents.forEach((a,i)=>{a.jammers=gadgetPlan.allocation[i]?1:0;});applyReservedIdentification(sim,launch.record);applyMasks(sim.state.agents,launch.record.masks);applyGloves(sim.state.agents,launch.record.gloves);applySquadArmor(sim.state.agents,launch.record.armor);applyBlades(sim.state.agents,launch.record.blades);briefing=false;economyRun=launch.id;fieldWeaponIdentities=captureFieldWeaponIdentities(launch.record,economyRun);plantHeists(sim.state,missionHeists(launch.record));if(campaignStage===null&&!followupId)for(const who of facesTonight(launch.record,sideJob,launch.record.issued))plantFace(sim.state,who);sim.state.startedAt=Date.now();plantBreaks(sim.state,launch.record.issued);if(sideJob)plantNight(sim.state,nightTonight(sideJob,launch.record.issued));const sky=sideJob?jobSky(launch.record,sideJob):null;if(sky){sim.state.sky=sky.kind;if(SKY_LINES[sky.kind])sim.state.message=SKY_LINES[sky.kind];}if(sideJob){const words=plantSpared(sim.state,sparedTonight(launch.record,sideJob,launch.record.issued));if(words)sim.state.message=words;}stampDeploymentTraits(sim,launch.record,economyRun);sim.sealDeployment();applyDeploymentRounds(sim.state.agents,roundNeeds,roundPlan.loads);if(reliableAmmoForAutomation()){sim.state.reliableAmmo=true;sim.state.combatRollSeed=11848;}applyCampaignStageSupplies(campaignRecord,campaignStage,sim.state.agents,campaignMedkitRecipient);clearPreview();frameClock.reset(performance.now());lastStatus='';sync();writeSave();focusGame();vanScene(arrivalScene(sideJob,scenario.id,economyRun,gameNow(launch.record,jobHours(launch.record,sideJob))),false);}
const papersHere=(wallet=readEconomy(deploymentStorage()))=>papersIn(pressDays(wallet),wallet.away?.city??HOME.city,today(gameNow(wallet)));
function morningPaper(wallet){return tellDay(papersHere(wallet).fresh);}
// Today's paper goes to the drawer once it has been read.
const nightJob=night=>SIDE_JOBS.find(j=>j.id===night?.job)??null;
const pressDays=wallet=>dailyEditions(readEditions(deploymentStorage(),wallet.settled),night=>jobSite(nightJob(night))?.city??'Barcelona');
const tellDay=day=>day?pressEdition(day,nightJob):null;
function oldPapers(wallet){return papersHere(wallet).old;}
function vanScene(scene,leaving){if(scene)void playVanScene(scene,{audio,output:audio&&effectsOn()?effectsOutput(audio):null,leaving,still:reducedMotion.matches});}
el('deploy-squad').onclick=()=>deploySquad();
// Who carries the jammer is remembered like the rest of the gear.
const JAMMER_SEATS='tactical-shadowops.jammer-seats.v1';
const keepJammers=()=>{try{deploymentStorage().setItem(JAMMER_SEATS,JSON.stringify(jammerSelection()));}catch{}};
try{const seats=JSON.parse(deploymentStorage().getItem(JAMMER_SEATS)??'null');if(Array.isArray(seats)&&seats.filter(v=>v===true).length<=readEconomy(deploymentStorage()).gadgetStock.jammers)['jammer-vega','jammer-echo'].forEach((id,i)=>{el(id).checked=seats[i]===true;});}catch{}
for(const id of ['jammer-vega','jammer-echo'])el(id).onchange=()=>{if(briefing){keepJammers();renderEconomyBalance();sync();}};
function confirmWithdrawal(){
 if(briefing||sim.state.phase!=='active')return true;
 const casualties=sim.state.agents.filter(a=>a.hp<=0).map(a=>a.name);
 const survivors=sim.state.agents.filter(a=>a.hp>0).map(a=>a.name);
 if(!window.confirm('¿Abandonar misión?\nBajas aceptadas: '+(casualties.join(', ')||'ninguna')+'\nSupervivientes: '+(survivors.join(', ')||'ninguno')+'\nSe registrará una derrota sin pago, sin extracción ni avance.'))return false;
 if(!sim.abortMission())return false;
 clearPreview();lastStatus='';sync();showReport();writeSave();return true;
}
el('abort-mission').onclick=()=>{if(!briefing&&sim.state.phase==='active')confirmWithdrawal();};
for(const prefix of ['campaign','report-campaign'])for(const id of ['cipher','iris'])el(prefix+'-handoff-'+id).onclick=()=>commitCampaignHandoff(id);
el('campaign-start').onclick=openCampaignStage;
el('campaign-medkit-recipient').onchange=()=>{if(!briefing)return;campaignMedkitRecipient=el('campaign-medkit-recipient').value;sync();};
el('report-campaign-next').onclick=openCampaignStage;
el('campaign-exit').onclick=()=>{if(!confirmWithdrawal())return;const url=launchUrl(launchParams);url.searchParams.delete('campaign');url.searchParams.delete('stage');url.searchParams.delete('followup');abandoning=true;writeSave();void goToUrl(url.href);};
el('open-briefing').onclick=()=>{if(!briefing)return;renderEconomyBalance();selectingMission=false;lastStatus='';sync();el('briefing-prepare').focus();};
el('briefing-back').onclick=()=>{if(sideSelection.requested||campaignStage!==null||followupId){navigateScenario(BLACK_ENVELOPE_ID);return;}selectingMission=true;lastStatus='';sync();(el('free-operations').open?el('open-briefing'):el('free-operations').querySelector('summary')).focus();};
// Map files need no HTML: any registered scenario without a selector button or
// dropdown option gets one, built from its data.
const selectableScenarios=scenario.procedural?[...SCENARIOS,scenario]:SCENARIOS;
for(const s of selectableScenarios){
 if(!el(s.button)){const b=document.createElement('button');b.type='button';b.id=s.button;b.dataset.scenarioOption=s.id;b.setAttribute('aria-pressed','false');const name=document.createElement('strong'),sub=document.createElement('small');name.textContent=s.name;sub.textContent=s.subtitle;b.append(name,sub);document.querySelector('.mission-options')?.append(b);}
 const select=el('scenario-select');if(![...select.options].some(o=>o.value===s.id))select.add(new Option(s.name,s.id));
}
for(const s of selectableScenarios)el(s.button).onclick=()=>{if(s.id!==scenario.id)navigateScenario(s.id);};
// Corporate sites stay out of free operations until the squad has a name.
// `var` on purpose: renderEconomyBalance may run before the selector is built.
var scenarioLockTargets;
scenarioLockTargets=selectableScenarios;
// Buttons that open a new procedural corporate site, keyed by a sample id of that family.
var proceduralLockTargets;
function lockScenarioButton(button,lock){
 // Places nobody has told the crew about are not on the board.
 button.disabled=button.hidden=!!lock;button.dataset.locked=String(!!lock);
}
function renderScenarioLocks(wallet){
 if(!scenarioLockTargets)return;
 const reputation=wallet?.mercenary?.reputation??0,select=el('scenario-select');
 for(const s of scenarioLockTargets){
  const button=el(s.button),lock=s.id===scenario.id?null:freeOperationLock(s.id,reputation);
  if(!button)continue;
  lockScenarioButton(button,lock);
  const option=[...select.options].find(o=>o.value===s.id);if(option)option.disabled=option.hidden=!!lock;
 }
 for(const [button,sample] of proceduralLockTargets??[])lockScenarioButton(button,freeOperationLock(sample,reputation));
}
renderScenarioLocks(readEconomy(deploymentStorage()));
const randomFacility=document.createElement('button');randomFacility.type='button';randomFacility.id='select-new-facility';
const randomTitle=document.createElement('strong'),randomSub=document.createElement('small');randomTitle.textContent='Nueva instalación procedural';randomSub.textContent='Edificio variable · Seguridad electrónica · Semilla reproducible';randomFacility.append(randomTitle,randomSub);document.querySelector('.mission-options')?.append(randomFacility);
randomFacility.onclick=()=>{let seed=Math.floor(Math.random()*0x100000000);if(seed===scenario.seed)seed=(seed+1)>>>0;navigateScenario(formatFacilityReference(seed));};
const randomDual=document.createElement('button');randomDual.type='button';randomDual.id='select-new-dual-facility';
const dualTitle=document.createElement('strong'),dualSub=document.createElement('small');dualTitle.textContent='Nueva operación de doble objetivo';dualSub.textContent='Expediente e inteligencia obligatorios · Semilla reproducible';randomDual.append(dualTitle,dualSub);document.querySelector('.mission-options')?.append(randomDual);
randomDual.onclick=()=>{let seed=Math.floor(Math.random()*0x100000000);if(seed===scenario.seed)seed=(seed+1)>>>0;navigateScenario(formatFacilityReference(seed,4));};
const randomWarehouse=document.createElement('button');randomWarehouse.type='button';randomWarehouse.id='select-new-warehouse';
const warehouseTitle=document.createElement('strong'),warehouseSub=document.createElement('small');warehouseTitle.textContent='Otro almacén';warehouseSub.textContent='Nave industrial · Pasillos de carga';randomWarehouse.append(warehouseTitle,warehouseSub);document.querySelector('.mission-options')?.append(randomWarehouse);
randomWarehouse.onclick=()=>{let seed=Math.floor(Math.random()*0x100000000);if(seed===scenario.seed)seed=(seed+1)>>>0;navigateScenario(formatWarehouseReference(seed));};
const randomLab=document.createElement('button');randomLab.type='button';randomLab.id='select-new-lab';
const labTitle=document.createElement('strong'),labSub=document.createElement('small');labTitle.textContent='Nuevo laboratorio procedural';labSub.textContent='Sala limpia central · Anillo de seguridad · Ventilación';randomLab.append(labTitle,labSub);document.querySelector('.mission-options')?.append(randomLab);
randomLab.onclick=()=>{let seed=Math.floor(Math.random()*0x100000000);if(seed===scenario.seed)seed=(seed+1)>>>0;navigateScenario(formatLabReference(seed));};
const randomDatacenter=document.createElement('button');randomDatacenter.type='button';randomDatacenter.id='select-new-datacenter';
const dcTitle=document.createElement('strong'),dcSub=document.createElement('small');dcTitle.textContent='Nuevo centro de datos procedural';dcSub.textContent='Dos salas de servidores · Pasillos redundantes · Seguridad electrónica';randomDatacenter.append(dcTitle,dcSub);document.querySelector('.mission-options')?.append(randomDatacenter);
mountSitePhotos(document.querySelector('.mission-options'));
{const shot=sitePhoto(scenario.id),spot=el('briefing-site');if(shot){shot.addEventListener('error',()=>{spot.hidden=true;});spot.replaceChildren(shot);spot.hidden=false;}}
// The desk's sheets lie over the room: a click on the room or Escape puts them away.
const deskSheets=[el('campaign-squad-stats'),el('free-operations'),el('reset-local-progress').closest('details')],sheetFloats=sheet=>sheet.open&&getComputedStyle(sheet).position==='fixed';
document.addEventListener('pointerdown',event=>{for(const sheet of deskSheets)if(sheetFloats(sheet)&&!sheet.contains(event.target)&&!event.target.closest?.('dialog'))sheet.open=false;});
document.addEventListener('keydown',event=>{if(event.key!=='Escape'||document.querySelector('dialog[open]'))return;for(const sheet of deskSheets)if(sheetFloats(sheet)){sheet.open=false;sheet.querySelector('summary').focus({preventScroll:true});}});
randomDatacenter.onclick=()=>{let seed=Math.floor(Math.random()*0x100000000);if(seed===scenario.seed)seed=(seed+1)>>>0;navigateScenario(formatDatacenterReference(seed));};
proceduralLockTargets=[[randomLab,formatLabReference(0)],[randomDatacenter,formatDatacenterReference(0)]];renderScenarioLocks(readEconomy(deploymentStorage()));
const facilityInput=el('facility-seed'),facilityStatus=el('facility-seed-status');
const facilityVersion=el('facility-version');
facilityVersion.value=scenario.family==='datacenter'?'datacenter-v1':scenario.family==='lab'?'lab-v1':scenario.family==='warehouse'?'warehouse-v1':String(scenario.procedural?scenario.version:DEFAULT_FACILITY_VERSION);
if(scenario.procedural)facilityInput.value=String(scenario.seed);
el('facility-seed-form').onsubmit=e=>{
 e.preventDefault();
 const reference=parseProceduralReference(facilityInput.value,facilityVersion.value);
 if(reference===null){facilityInput.setAttribute('aria-invalid','true');facilityStatus.textContent='Semilla inválida: usa un entero entre 0 y 4294967295.';return;}
 facilityInput.removeAttribute('aria-invalid');
 const next=reference.id;
 if(next===scenario.id){facilityStatus.textContent='Esta instalación ya está seleccionada.';return;}
 const siteLock=freeOperationLock(next,readEconomy(deploymentStorage()).mercenary?.reputation??0);
 if(siteLock){facilityStatus.textContent=freeOperationLockLabel(siteLock);return;}
 navigateScenario(next);
};
facilityInput.oninput=facilityVersion.onchange=()=>{facilityInput.removeAttribute('aria-invalid');facilityStatus.textContent='';};

for(const i of [0,1])el('briefing-'+i).onclick=()=>openDossier(i,'armory');
function openMarket(){if(!briefing||document.querySelector('dialog[open]'))return;const city=awayCity(),here=city?brokerIn(city):null;if(city&&!here)return;clearPreview();brokerMarket.go(here?.id??'nexo');}
function openContracts(){const desk=el('fixer-market');if(!briefing||desk.open||el('operative-dossier').open||el('squad-stock').open)return;clearPreview();loadMarketBackdrop(desk);desk.showModal();nexoServices.open();}
const brokerMarket=createBrokerMarket({repair:(serial,shop,after)=>{if(briefing&&sim.canConfigureArmory())repairGun(serial,shop,after);},canTravel:()=>briefing&&selectingMission,getSaved:()=>readDeployment(deploymentStorage()),getWallet:armoryOptions.getWallet,getChoices:armoryOptions.getChoices,trade:(action,broker,id,expected)=>briefing&&sim.canConfigureArmory()?(broker==='nexo'?tradeWithNexo(deploymentStorage(),action,id,expected,captureDeployment(sim)):tradeWithBroker(deploymentStorage(),action,broker,id,expected,captureDeployment(sim))):{accepted:false,reason:'deployed'},onChange:()=>{writeDeployment(deploymentStorage(),sim);renderEconomyBalance();sync();},travel:city=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();goPlaces(city);},siteName:id=>selectableScenarios.find(s=>s.id===id)?.name??null,goToSite:id=>{if(id!==scenario.id||!freeOperation)void navigateScenario(id);else if(selectingMission)el('open-briefing').click();}});
for(const id of ['open-fixer-market','open-fixer-selection'])el(id).onclick=()=>openMarket();
el('open-contract-board').onclick=()=>openContracts();
el('hub-lay-low').onclick=()=>{const night=layLowNight(deploymentStorage());el('lay-low-status').textContent=night.line;tone(night.accepted?220:125);if(night.accepted){renderEconomyBalance();refreshMercenaryHub();sync();}};
 // Optional art never gates access to existing operations or service controls.
 const hideoutArt=el('hideout-art'),hideoutScene=el('hideout-scene');
 let operationsOpener=null;
 const showOperations=(open,opener=null)=>{
  if(!briefing||!selectingMission)return;
  const shortcut=el(el('hub-open-comms').hidden?'hub-open-operations':'hub-open-comms');
  if(open)operationsOpener=opener??shortcut;
  el('hub-hideout-panel').hidden=open;
  el('hub-operations-panel').hidden=!open;
  el('hub-return-hideout').hidden=!open;
  el('selection-title').textContent=open?'Comunicaciones':awayCity()?'El motel':'La guarida';
  if(open){
   bbs.open();
   const target=el('story-dossier');
   target.tabIndex=-1;
   target.focus({preventScroll:true});
  }else{
   operationsOpener?.focus({preventScroll:true});
   // The scene hotspot may be gone after a resize or an art fallback.
   if(!operationsOpener||document.activeElement!==operationsOpener)shortcut.focus({preventScroll:true});
   operationsOpener=null;
  }
  el('mission-selection').querySelector('.mission-selection-scroll').scrollTop=0;
 };
 el('hub-open-operations').onclick=()=>openContracts();
 el('hub-open-comms').onclick=()=>showOperations(true);
 el('hub-return-hideout').onclick=()=>showOperations(false);
 el('hub-travel').onclick=()=>goPlaces();
 openStory=()=>showOperations(true);
 el('hideout-recommendation-action').onclick=()=>openContracts();
 const disposalButton=document.createElement('button');disposalButton.id='motel-dispose';disposalButton.type='button';disposalButton.textContent='Deshacerse de armas';disposalButton.onclick=()=>openAwayDisposal();el('hub-travel').after(disposalButton);
 const station=(id,title,description,status='')=>{
  const button=document.createElement('button');button.type='button';button.id=id;button.className='comms-station';
  const art=document.createElement('span');art.className='comms-station-art';art.setAttribute('aria-hidden','true');
  const copy=document.createElement('span');copy.className='comms-station-copy';
  const name=document.createElement('strong');name.textContent=title;
  const detail=document.createElement('span');detail.textContent=description;
  copy.append(name,detail);
  if(status){const badge=document.createElement('small');badge.className='comms-station-status';badge.textContent=status;copy.append(badge);}
  button.append(art,copy);return button;
 };
 const bbs=createBrokerBbs({wallet:()=>readEconomy(deploymentStorage()),quote:(broker,kind,id,quantity)=>quoteSupplyRequest(deploymentStorage(),broker,kind,id,quantity),order:(broker,kind,id,expected)=>{const result=orderSupply(deploymentStorage(),broker,kind,id,expected);if(result.accepted)renderEconomyBalance();return result;},dismiss:broker=>{const result=dismissSupply(deploymentStorage(),broker);if(result.accepted)renderEconomyBalance();return result;},read:()=>{markSupplyMessagesRead(deploymentStorage());renderEconomyBalance();},openBroker:id=>brokerMarket.go(id),openJobs:()=>openContracts(),sender:()=>el('hub-story-sender').textContent.replace(/^De:\s*/,''),host:document.querySelector('.hub-expeditions'),story:[el('story-dossier'),el('hub-contracts')]});refreshBbs=()=>bbs.refresh();
 const casebookButton=station('hideout-casebook','Lo que sabemos','Hilos abiertos y quién se quedó con qué');
 const casebook=createCampaignCasebookView({read:()=>({campaign:readCampaign(deploymentStorage()),wallet:readEconomy(deploymentStorage())}),launch:id=>openCaseJob(id),main:kind=>kind==='followup'?openCampaignFollowup():openCampaignStage(),decision:()=>showOperations(true,casebookButton),focus:()=>casebookButton.focus()});
 casebookButton.onclick=()=>casebook.open();document.querySelector('.comms-stations').append(casebookButton);
 el('hub-open-comms').hidden=false;
 const personnel=createPersonnelView(el,()=>({roster:readRoster(deploymentStorage()),career:readCareer(deploymentStorage()),wallet:readEconomy(deploymentStorage())}),{
  quote:id=>briefing&&!personnelResumeBlocked?quoteStoredCompanyHire(deploymentStorage(),id):{ok:false},
  hire:(id,quote)=>briefing&&!personnelResumeBlocked?signStoredCompanyHire(deploymentStorage(),id,quote):{accepted:false},
  share:(id,cost)=>{const r=briefing&&!personnelResumeBlocked?shareWith(deploymentStorage(),id,cost):{accepted:false};tone(r.accepted?300:125);if(r.accepted){renderEconomyBalance();lastStatus='';sync();}return r;},
  onFunds:updateCrewPurses,photo:id=>['Vega','Echo'].includes(id)?portraitCopy({name:id}):null
 });
 el('open-personnel-selection').onclick=()=>{
  if(!briefing||!selectingMission||document.querySelector('dialog[open]'))return;
  personnel.open();
 };
 const clinic=createClinicView(el,{
  getPatients:()=>readMercenaryClinicPatients(deploymentStorage()),
  getWallet:()=>readEconomy(deploymentStorage()),
  quote:id=>quoteMercenaryTreatment(deploymentStorage(),id),
  photo:id=>{const url=portraitUrl(String(id).replace(/^merc-/,''));if(!url)return ['Vega','Echo'].includes(id)?portraitCopy({name:id},224):null;const img=document.createElement('img');img.alt='';img.src=url;img.onerror=()=>img.remove();return img;},
  treat:(id,expected)=>briefing&&selectingMission&&el('mercenary-clinic').open?treatMercenary(deploymentStorage(),id,expected):{accepted:false,reason:'active-run'},
  rest:clock=>briefing&&selectingMission&&el('mercenary-clinic').open?restCrew(deploymentStorage(),clock):{accepted:false,reason:'active-run'},
  onChange:()=>{renderEconomyBalance();sync();}
 });
 el('open-clinic-selection').onclick=()=>{
  if(!briefing||!selectingMission||document.querySelector('dialog[open]'))return;
  clinic.open();
 };
 mountHideoutDock(document.querySelector('.hideout-dock'),el('hideout-scene'));mountHideoutHalo(el('hideout-scene'));mountHideoutLife(el('hideout-scene'));
 for(const [index,name] of ['vega','echo'].entries())el('hub-'+name).onclick=()=>{
  if(!briefing||!selectingMission||el('operative-dossier').open||el('fixer-market').open||el('squad-stock').open||!sim.state.agents[index])return;
  openDossier(index,'stats','hideout');
 };

 const hideoutBase='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/hideout';
 const hideoutVariants=[{key:'crew',url:hideoutBase+'/v2/hideout-crew.webp'},{key:'empty',url:hideoutBase+'/v1/hideout-bg.webp'}];
 const hideoutArtStatus=document.createElement('p');
 hideoutArtStatus.id='hideout-art-status';
 hideoutArtStatus.setAttribute('role','status');
 hideoutArtStatus.hidden=true;
 hideoutScene.before(hideoutArtStatus);
 function showHideoutArtStatus(variant){
  // The radio in the room is the way in; without it, the dock keeps one.
  el('hub-open-comms').hidden=false;
  hideoutArtStatus.hidden=variant==='crew'||variant==='away';
  hideoutArtStatus.textContent=variant==='empty'
   ?'Panorama de reserva. Vega y Echo siguen en los accesos directos.'
   :variant==='unavailable'?'Panorama no disponible. Usa los accesos directos.':'';
 }
 let hideoutAttempt=0;
 const roomVariants=()=>{const city=awayCity();return city?[{key:'away',url:artUrl('/art/motel/'+MOTELS[city]+'-v1.webp')}]:hideoutVariants;};
 const clockIn=()=>renderWhereabouts(el('whereabouts'),readEconomy(deploymentStorage()));setInterval(clockIn,15000);
 showBase=()=>{const city=awayCity();document.body.toggleAttribute('data-away',!!city);disposalButton.hidden=!city;el('hub-open-comms').hidden=false;el('selection-title').textContent=city?'El motel':'La guarida';clockIn();
  const [name,place]=el('hub-travel').querySelectorAll('.dock-text>*');name.textContent=city?'Volver a casa':'Viajar';place.textContent=city??'Barcelona';hideoutAttempt=0;loadHideout();};
 function loadHideout(){
  const variant=roomVariants()[hideoutAttempt++];
  if(!variant){hideoutArt.onload=hideoutArt.onerror=null;hideoutScene.hidden=true;hideoutScene.dataset.artVariant='unavailable';showHideoutArtStatus('unavailable');return;}
  hideoutArt.onload=()=>{
   if(!hideoutArt.naturalWidth){loadHideout();return;}
   hideoutArt.onload=hideoutArt.onerror=null;
   hideoutScene.dataset.artVariant=variant.key;hideoutScene.hidden=false;showHideoutArtStatus(variant.key);
   if(variant.key==='crew')showClinicPhoto(document.querySelector('#mercenary-clinic .clinic-room'),variant.url);
  };
  hideoutArt.onerror=loadHideout;
  hideoutArt.src=variant.url;
 }
 showBase();
 for(const hotspot of hideoutScene.querySelectorAll('[data-hideout-target]')){
  hotspot.onclick=()=>{
   if(!briefing||!selectingMission)return;
   const target=el(hotspot.dataset.hideoutTarget);
   if(target.id==='story-dossier'){
    showOperations(true,hotspot);
   }else target.click();
  };
 }

el('hub-signal-action').onclick=()=>openContracts();
el('free-operations').open=campaignStage===null&&!followupId&&!sideSelection.requested&&campaignParams.has('scenario');
// Kitting out happens on the warehouse bench, over the same squad the briefing uses.
const ownedParts=wallet=>normalizeEquipmentUnits(wallet,captureDeployment(sim)).accessories;
function benchKitOptions(){
 const wallet=()=>readEconomy(deploymentStorage()),open=()=>briefing&&el('squad-stock').open&&sim.canConfigureArmory();
 const done=result=>{tone(result.ok?300:125);if(result.ok){armoryOptions.onChange();refreshMaintenanceStock();}return result;};
 return {open:!!briefing&&sim.canConfigureArmory(),names:sim.state.agents.map(operativeCallsign),
  holder:serial=>weaponHolder(sim,wallet(),serial),carried:()=>carriedSerials(sim,wallet()),plan:(serial,id)=>mountPlan(sim,wallet(),serial,id),owned:()=>ownedParts(wallet()),
  mount:(serial,id,off)=>open()?done(mountOnWeapon(sim,wallet(),serial,id,off)):{ok:false,reason:'sealed'},
  give:(serial,index)=>open()?done(giveWeapon(sim,wallet(),index,serial)):{ok:false,reason:'sealed'},
  armor:(action,id,value)=>{const result=open()?changeArmor(deploymentStorage(),action,id,value):{accepted:false,reason:'deployed'};tone(result.accepted?300:125);if(result.accepted){renderEconomyBalance();refreshMaintenanceStock();}return result;},
  photo:index=>portraitCopy(sim.state.agents[index])};
}
// One workshop window for the warehouse and for every contact who mends guns.
function repairGun(serial,shop,after){
 const storage=deploymentStorage(),model=readEconomy(storage).weaponInstances?.items.find(i=>i.serial===serial)?.model;
 openRepairDialog({serial,name:(weaponDefinition(model)?.name??'Arma')+' #'+serial,getWallet:()=>readEconomy(storage),gunsmith:()=>crewGunsmith(storage),known:id=>(!shop||id===shop)&&repairShopKnown(readEconomy(storage),id),portrait:id=>['chata','bastian','nexo'].includes(id)?(import.meta.env.BASE_URL||'/')+'art/brokers/'+id+'.webp':null,repair:(...args)=>{const result=maintainEquipmentUnit(storage,...args);if(result.accepted&&args[2]?.shop==='crew'&&markPractised(storage,sim.state.agents,'gunsmith'))career=readCareer(storage);after();return result;}});
}
function refreshMaintenanceStock(){const city=awayCity();el('squad-stock').toggleAttribute('data-away',!!city);el('stock-title').textContent=city?'Equipo del motel · '+city:'Almacén de la escuadra';el('stock-title').previousElementSibling.textContent=city?'ALOJAMIENTO TEMPORAL':'GUARIDA / DEPÓSITO 01';renderSquadStock(el('stock-list'),readEconomy(deploymentStorage()),captureDeployment(sim),{rackStorage:deploymentStorage(),kit:benchKitOptions(),openValuableBroker:id=>{if(briefing&&sim.canConfigureArmory()){el('squad-stock').close();brokerMarket.go(id);}},magazine:(action,target,price)=>{if(!briefing||!el('squad-stock').open||!sim.canConfigureArmory())return false;const result=changeMagazines(deploymentStorage(),action,target,price);tone(result.accepted?300:125);refreshMaintenanceStock();renderEconomyBalance();sync();return result.accepted;},sell:(serial,refund)=>{if(!briefing||!el('squad-stock').open||!sim.canConfigureArmory())return;const result=sellWeaponUnit(deploymentStorage(),serial,refund,captureDeployment(sim));if(!result.accepted)window.alert(result.reason==='stale'?'La oferta ha cambiado. Revisa el nuevo precio.':'No se pudo vender el arma. Comprueba que no esté asignada.');refreshMaintenanceStock();renderEconomyBalance();sync();return result.accepted;},savedChoices:readDeployment(deploymentStorage()),convertCaliber:city?undefined:(serial,model)=>{if(!briefing||!el('squad-stock').open)return;const result=convertEquipmentCaliber(deploymentStorage(),serial,model,captureDeployment(sim));if(!result.accepted)window.alert(result.reason==='funds'?'Fondos insuficientes para la conversión.':'No se pudo convertir el arma. Revisa que esté libre y analizada.');refreshMaintenanceStock();renderEconomyBalance();sync();return result.accepted;},upgrade:city?undefined:(serial,id,expectedTraits)=>{if(!briefing||!el('squad-stock').open)return;const result=upgradeEquipmentUnit(deploymentStorage(),serial,id,expectedTraits);if(!result.accepted)window.alert(result.reason==='funds'?'Fondos insuficientes para el trabajo de taller.':'No se pudo hacer el trabajo de taller.');refreshMaintenanceStock();renderEconomyBalance();sync();return result.accepted;},mark:(serial,next,expected)=>{if(!briefing||!el('squad-stock').open)return;const storage=deploymentStorage();const named=next.nickname.trim()===expected.nickname||renameEquipmentUnit(storage,serial,next.nickname,expected.nickname).accepted;const tagged=next.tag===expected.tag||tagEquipmentUnit(storage,serial,next.tag,expected.tag).accepted;if(!named||!tagged)window.alert('No se pudo guardar el alias o la marca. Comprueba el ejemplar y el texto.');refreshMaintenanceStock();renderEconomyBalance();sync();},identify:city?undefined:(serial,cost)=>{if(!briefing||!el('squad-stock').open)return;const result=identifyEquipmentUnit(deploymentStorage(),serial,cost);if(!result.accepted)window.alert('No se pudo identificar el arma. Comprueba los fondos y el estado del equipo.');refreshMaintenanceStock();renderEconomyBalance();sync();return result.accepted;},repairShops:city?[]:REPAIR_SHOPS.map(s=>s.id).filter(id=>repairShopKnown(readEconomy(deploymentStorage()),id)),maintain:serial=>{if(!briefing||!el('squad-stock').open)return;repairGun(serial,null,()=>{refreshMaintenanceStock();renderEconomyBalance();sync();});}});}
mountLoadingCurtains({'squad-stock':'Almacén','fixer-market':'Mesa de operaciones','broker-market':'Mercado negro','operative-dossier':'Escuadra'});
function openStock(){const dialog=el('squad-stock');if(!briefing||dialog.open||el('operative-dossier').open||el('fixer-market').open)return;clearPreview();refreshMaintenanceStock();dialog.showModal();}
for(const id of ['open-stock-selection','open-stock-briefing'])el(id).onclick=openStock;
// New game: wipe this squad's progress (keeping audio preferences), mark the
// fresh start so an account copy is replaced rather than offered back, and
// land in the hideout with the starter squad.
const pickTraits=done=>{const dialog=openTraitPicker({photo:name=>FOUNDER_PHOTOS+'/'+name.toLowerCase()+'-portrait.webp',onDone:(choice,told)=>{writeGuide(deploymentStorage(),{on:told,done:[]});done(choice);guide=null;}});dialog.style.setProperty('--menu-art','url("'+MAIN_MENU_ART+'")');};
function startNewGame(choice){
 const storage=deploymentStorage(),previous=abandoning,told=readGuide(storage);
 abandoning=true;
 const result=resetLocalProgress(storage);
 if(!result.ok){abandoning=previous;return result;}
 if(choice){startWithTraits(storage,choice);writeGuide(storage,told);}
 try{storage.setItem(FRESH_START_KEY,JSON.stringify({at:Date.now()}));}catch{}
 void navigateWithParams(new URLSearchParams());
 return result;
}
el('reset-local-progress').onclick=()=>{
 if(!briefing||!selectingMission)return;
 if(!window.confirm('¿Empezar desde cero? Se eliminará todo el progreso de esta escuadra. No se puede deshacer.'))return;
 pickTraits(choice=>{const result=startNewGame(choice);
 if(!result.ok)el('reset-progress-status').textContent=result.restored?'No se pudo borrar el progreso; se conservaron los datos.':'No se pudo completar el borrado. Revisa los permisos de almacenamiento del navegador.';});
};
// The cloud boot has already consumed a fresh-start mark; drop any leftover.
try{deploymentStorage().removeItem(FRESH_START_KEY);}catch{}
// After the rest of the start-up, so a pending debrief or a blocked legacy
// save keeps priority over the title screen.
// F5 in the middle of a deployment never leaves the operation: the title
// screen on reload belongs to the hideout only.
function mainMenuOptions(container){
 for(const [id,label] of [['sound-enabled','Sonido general'],['music-volume','Volumen de música'],['music-muted','Silenciar música'],['effects-volume','Volumen de efectos'],['effects-muted','Silenciar efectos']]){
  const original=el(id),row=document.createElement('label'),control=document.createElement('input');
  row.className='main-menu-option';control.type=original.type;control.checked=original.checked;control.value=original.value;
  if(control.type==='range'){control.min=original.min;control.max=original.max;control.step=original.step;}
  control.addEventListener(control.type==='range'?'input':'change',()=>{
   original.checked=control.checked;original.value=control.value;
   original.dispatchEvent(new Event(control.type==='range'?'input':'change',{bubbles:true}));
  });
  row.append(label,control);container.append(row);
 }
}
function openMainMenu(){
 if(!el('report').hidden||legacyRealtimeBlocked||document.querySelector('dialog[open]'))return;
 const storage=deploymentStorage();
 mountMainMenu(document,{summary:mainMenuSummary(storage,{scenarioTitle:id=>scenarioById(id)?.title}),art:MAIN_MENU_ART,
  saves:{read:()=>manualSaves(storage),save:index=>briefing&&selectingMission&&!hasPendingWithdrawal(storage)?saveManualSlot(storage,index):{ok:false},
   confirm:message=>window.confirm(message),load:index=>{
    if(hasPendingWithdrawal(storage))return {ok:false};
    const result=loadManualSlot(storage,index);if(!result.ok)return result;
    replacingSave=true;
    try{storage.setItem(FRESH_START_KEY,JSON.stringify({at:Date.now()}));}catch{}
    void navigateWithParams(new URLSearchParams());return result;
   }},options:mainMenuOptions,
  onNewGame:startNewGame,pickTraits,onContinue:choice=>{if(!choice){if(titleResume&&briefing){replacingSave=true;void navigateWithParams(titleResume);}else el('free-operations').open=false;titleResume=null;return;}const out=startWithTraits(storage,choice);if(!out.accepted)return;career=out.career;refreshPreparationCareer(sim);refreshSquadStats();lastStatus='';sync();}});
 document.getElementById('main-menu')?.addEventListener('close',()=>{if(!replacingSave)comeHome();});
}
const menuReturn=document.createElement('button');menuReturn.type='button';menuReturn.id='open-main-menu';menuReturn.textContent='Menú principal';
el('hub-utilities').prepend(menuReturn);menuReturn.onclick=()=>{if(briefing&&selectingMission){const gear=el('hub-gear');if(gear?.getAttribute('aria-expanded')==='true')gear.click();openMainMenu();}};
const greet=startupGreet;
setTimeout(()=>{
 if(!greet){comeHome();return;}
 if(launchSource()==='reload'&&!briefing)return;
 openMainMenu();
},0);
setTimeout(()=>keepPlaying(sessionStorage),50);
const missionDetails=el('mobile-mission-details'),missionIntel=el('mission-phase').parentElement;
function setMissionDetails(open){missionIntel.dataset.details=String(open);missionDetails.setAttribute('aria-expanded',String(open));}
missionDetails.addEventListener('click',()=>setMissionDetails(missionDetails.getAttribute('aria-expanded')!=='true'));
setMissionDetails(false);
el('briefing-jammers').querySelector('.prep-jammer-art').append(prepItemArt('consumables','jammer'));
function renderCampaignSupplyPreview(node,rows){
 node.hidden=!rows.length;const signature=JSON.stringify(rows);if(node.dataset.signature===signature)return;node.dataset.signature=signature;
 node.replaceChildren(...rows.map(r=>{const row=document.createElement('div'),name=document.createElement('strong'),ammo=document.createElement('span'),med=document.createElement('span'),ammoIcon=document.createElement('i');row.className='briefing-supply-row';name.textContent=r.name;ammo.className='prep-supply-item';med.className='prep-supply-item';ammoIcon.className='prep-ammo-art';ammoIcon.setAttribute('aria-hidden','true');ammo.append(ammoIcon,r.rounds+' munición');med.append(prepItemArt('consumables','medkit'),r.medkits+(r.medkits===1?' botiquín':' botiquines'));row.append(name,ammo,med);return row;}));
}
function sync(){
 roomHint();
 if(briefing)renderDeployBill();
 planButton.textContent=infiltrationPlans.has(sim)?'Plan preparado':'Plan de infiltración';
 const waypoint=pendingPlanWaypoint(sim);planOrderButton.hidden=briefing||!waypoint;planOrderButton.disabled=!sim.canOrderMove();
 if(!briefing)for(const a of sim.state.agents)if(a.plannedWaypoint&&Math.hypot(a.x-a.plannedWaypoint.x,a.y-a.plannedWaypoint.y)<=.3)delete a.plannedWaypoint;
 if(briefing&&missionDetails.getAttribute('aria-expanded')==='true')setMissionDetails(false);
 if(briefing&&campaignStage!==null){const candidates=campaignStageMedkitCandidates(campaignRecord,campaignStage,sim.state.agents),selector=el('campaign-medkit-recipient');if(!candidates.includes(campaignMedkitRecipient))campaignMedkitRecipient='auto';selector.value=campaignMedkitRecipient;for(const option of selector.options)option.disabled=option.value!=='auto'&&!candidates.includes(option.value);el('campaign-medkit-choice').hidden=candidates.length<2;const rows=previewCampaignStageSupplies(campaignRecord,campaignStage,sim.state.agents,sim.state.difficulty,campaignMedkitRecipient);renderCampaignSupplyPreview(el('briefing-campaign-supplies'),rows);}
 el('difficulty-options').disabled=!briefing;
 // Behind the hideout and the briefing nobody sees the field: do not draw it.
 if(camera&&camera.visible===briefing)camera.setVisible(!briefing);
 briefingView.refresh(sim,briefing?(selectingMission?'selection':'briefing'):'deployed',career,contractRecord);
 updateDossier();
 if(el('fixer-market').open)nexoServices.refresh();
 const s=sim.state,agents=sim.selection(),quiet=agents.every(a=>a.crouch),mixed=agents.some(a=>a.crouch)&&!quiet,active=!briefing&&s.phase==='active';
 el('focus-operative').disabled=!active||!agents.some(a=>a.hp>0);
 const turns=s.mode==='turns',turnReady=!turns||s.turn.stage==='player';
 announceField();
 const phase=briefing?(selectingMission?'SELECCIÓN':'BRIEFING'):s.phase==='won'?'ÉXITO':s.phase==='failed'?'FALLIDA':turns?'TURNO '+s.turn.round+' · '+(s.turn.stage==='enemy'?'ENEMIGO':turnReady?'ESCUADRA'+(s.turn.order&&s.turn.order[s.turn.slot].members.length<s.agents.length?' · '+turnOwners(s).toUpperCase():''):'ACCIÓN'):s.paused?'PAUSA TÁCTICA':'EN CURSO';
 const status=statusSegments({message:s.message,phase:[phase,...(!briefing&&s.phase==='active'?[raidCountdown(s),policeCountdown(s),hunterNotice(s),captiveNotice(s),siegeLabel(s,s.turn?.round),planCountdown(s),alarmCountdown()]:[])].filter(Boolean).join(' · '),seconds:Math.floor(s.time),state:s,demands:!briefing&&s.phase==='active'?contractTally(sideJob,s):''});
 const marked=s.agents.filter(a=>a.waiting||a.holdAt),ready=marked.filter(a=>a.waiting).length,holds=agents.filter(a=>a.waiting||a.holdAt).length;
 const nearby=[...sim.doors.values()].filter(d=>sim.canReachDoor(d.x,d.y)),label=doorLabel(nearby),units=s.agents.map(a=>[a.hp,operativeState(a,s.mode),a.exposure>.05,a.ap,!!a.overwatch,a.loadout.magazine,a.loadout.reserve,a.loadout.weapon,a.loadout.slots[a.loadout.activeSlot].accessory??null,nextRound(a.loadout.slots[a.loadout.activeSlot])?.quality??null,a.loadout.slots[a.loadout.activeSlot].magazineRounds?.length??null]);
 const currentSight=active&&turns?sim.currentWatch():[],visibleNames=currentSight.flatMap((source,i)=>source.guards+source.cameras?[s.agents[i].name]:[]);
 const sightWarning=visibleNames.length?'Bajo visión ahora: '+visibleNames.join(' y ')+crew('. Los vigilantes pueden moverse al acabar el turno.'):'';
 const queued=s.agents.some(a=>a.route.length||a.target!==null);
 const closeQuarters=String(lureMode)+String(smokeMode)+s.agents.map(a=>a.lures+'/'+a.smokes).join('')+s.agents.map((a,i)=>sim.previewTakedown(i)?.reason+'/'+sim.previewDrag(i)?.reason+'/'+a.dragging+'/'+sim.previewHide(i)?.reason+'/'+a.hidden).join();
 const radioDue=s.guards.some(g=>g.hp===0&&!g.discovered&&!g.missed)?'RADIO EN '+(s.turn?s.radio.next+(s.radio.next===1?' TURNO':' TURNOS'):Math.ceil(s.radio.next)+' S'):'';
 const lootButton=el('loot-body'),lootPlan=sim.previewSearch(s.selected);
 const casingButton=el('collect-casings'),casingPlan=sim.previewCasingCleanup(s.selected);if(casingButton){casingButton.hidden=!(casingPlan?.count||casingPlan?.pending);casingButton.disabled=!active||!casingPlan?.ok;const label=casingPlan?.count?'Recoger '+casingPlan.count+' casquillos · 4 AP':'Casquillos · disponibles en el siguiente turno';casingButton.title=label;casingButton.dataset.tip=label;casingButton.setAttribute('aria-label',label);}
 const lootReady=active&&!!(lootPlan?.ok||lootPlan?.canSelect);
 lootButton.disabled=!lootReady;
 const lootTip=s.selected===-1?'Selecciona un operativo':lootReady?[lootPlan.canSelect?'Elegir material':'Saquear cuerpo',turns&&lootPlan.ap?lootPlan.ap+' AP':'',lootPlan.rounds?lootPlan.rounds+' unidades':'',lootPlan.keycard?'Tarjeta':'',lootPlan.medkit?'Botiquín':'',lootPlan.choices.map(o=>o.name).join(' · ')].filter(Boolean).join(' · '):active&&lootPlan?.reason==='capacity'?'Carga insuficiente: '+(lootPlan.load.current+lootPlan.load.added)+'/'+lootPlan.load.capacity+' u':active&&lootPlan?.reason==='budget'?'AP insuficientes para saquear':active&&lootPlan?.reason==='phase'?'Espera tu turno':'Acércate a un cuerpo sin registrar';
 if(lootButton.title!==lootTip)lootButton.title=lootButton.dataset.tip=lootTip;
 refreshTouchOrders();followMobileRoom();refreshMobileMapZoom();refreshAllyLocator();
 const snapshot=JSON.stringify([s.guards.filter(g=>g.heist).map(heistMark),raidCountdown(s),policeCountdown(s),hunterNotice(s),captiveNotice(s),siegeLabel(s,s.turn?.round),s.plan?planCountdown(s)+planObjective(s):'',alarmCountdown(),touchPhone.matches,touchOrders.armed,s.keycards,radioDue,closeQuarters,status,s.selected,s.agents.map(a=>a.gait).join(),quiet,mixed,appendMode,s.carrier,s.eliminateAll?s.guards.filter(g=>g.hp>0).length:'',marked.length,ready,holds,label,nearby.length,units,currentSight,s.compromised,s.lockdown,s.mode,s.turn?.stage,s.agents.map(operativeCallsign),s.intel?.collected,s.intel?.room,intelHidden(s),intelRoundsRemaining(s),activePowerEvent(s)?.label,initialStandby,queued,panMode,s.paused]);if(snapshot===lastStatus)return;lastStatus=snapshot;
 syncFieldPortraits();
 el('mission-phase').textContent=phase;el('mission-phase').parentElement.dataset.alert=String(s.compromised||s.phase==='failed');{const captive=(s.rescue?.name??'Informante').toUpperCase();el('mission-objective').textContent=(s.plan?planObjective(s):s.eliminateAll?(s.guards.every(g=>g.hp<=0)?'ZONA DESPEJADA · VOLVED':'ZONA DE COMBATE · QUEDAN '+s.guards.filter(g=>g.hp>0).length):s.rescueOnly?(s.rescue.hp<=0?captive+' · PERDIDO':s.rescue.extracted?captive+' · A SALVO':!s.rescue.released?'LOCALIZA AL '+captive:s.rescue.leader===null?captive+' SIN ESCOLTA · '+s.rescue.hp+' HP':'ESCOLTA · '+s.agents[s.rescue.leader].name+' · '+s.rescue.hp+' HP'):(s.siege&&!siegeDone(s)?'AGUANTAD EN '+s.siege.room.toUpperCase():s.carrier===null?'EXPEDIENTE PENDIENTE':'EXPEDIENTE RECUPERADO'))+(sideJob?.requiresBreaker?' · '+(s.security?.breakers?.some(b=>b.id===sideJob.requiresBreaker.id&&b.hacked===true)?'APAGÓN ACTIVO':'APAGÓN PENDIENTE'):'')+(sideJob?.requiresComputer?' · '+(s.security?.computers?.some(c=>c.id===sideJob.requiresComputer.id&&c.hacked===true)?'DATOS DESCARGADOS':'DATOS PENDIENTES'):'')+(activePowerEvent(s)?' · AVERÍA ELÉCTRICA':'');}missionIntel.dataset.carrier=String(s.rescueOnly?!!s.rescue?.released&&s.rescue.hp>0&&s.rescue.leader!==null:s.carrier!==null);el('mission-lockdown').hidden=!s.lockdown;el('mission-radio').hidden=!radioDue;el('mission-radio').textContent=radioDue;el('mission-keycard').hidden=!s.keycards;
 const deadline=el('mission-deadline'),countdown=[extractionCountdown(s),raidCountdown(s),policeCountdown(s),hunterNotice(s),captiveNotice(s),siegeLabel(s,s.turn?.round),planCountdown(s)].filter(Boolean).join(' · ');deadline.hidden=!countdown;deadline.textContent=countdown;deadline.toggleAttribute('data-police-coming',!!s.police&&s.police.left!==null&&!s.police.arrived);
 const intel=el('mission-secondary');intel.dataset.required=String(!!sim.level?.requiresIntel);intel.dataset.collected=String(!!s.intel?.collected);intel.hidden=!s.intel||intelHidden(s);intel.textContent=s.intel?(s.intel.collected?'INTEL RECUPERADA'+(sim.level?.requiresIntel&&s.carrier===null?' · EXPEDIENTE PENDIENTE':' · EXTRAE'):intelExpired(s)?'INTEL OPCIONAL · CADUCADA':(sim.level?.requiresIntel?'INTEL OBLIGATORIA · ':'INTEL OPCIONAL · ')+(s.intel.carried?'LA LLEVA UN CIVIL':s.intel.room.toUpperCase())+(intelRoundsRemaining(s)!=null?' · '+intelRoundsRemaining(s)+' RONDAS':'')):'';
 const heistLine=el('mission-heist'),wantedPieces=briefing?[]:s.guards.filter(g=>g.heist);heistLine.hidden=!wantedPieces.length;heistLine.textContent=wantedPieces.map(heistMark).join(' / ').toUpperCase();el('field-heist').hidden=heistLine.hidden;el('field-heist').textContent=heistLine.textContent;
 document.body.dataset.mode=s.mode;document.body.dataset.lockdown=String(!!s.lockdown);el('turn-help').hidden=!turns;
 el('input-hint').textContent=touchPhone.matches&&!briefing&&active?(touchOrders.armed?'Toca un objetivo para abrir sus órdenes.':panMode?'Desactivar desplazamiento para dar órdenes':turns?(turnReady?'Doble toque: confirmar · Pulsación larga: órdenes':'Resolviendo acción…'):'Toca: mover · Pulsación larga: órdenes'):briefing||!active?'':panMode?'Desplazar vista activo · desactívalo para dar órdenes':turns?(turnReady?'':'Resolviendo acción…'):s.paused?(initialStandby?'':queued?'Órdenes preparadas':'Pausa'):'';
 el('abort-mission').hidden=!active;el('abort-mission').disabled=!active;
 el('pause').title=turns?(sightWarning?sightWarning+' Acabar turno (Espacio)':'Acabar turno (Espacio)'):s.paused?'Ejecutar (Espacio)':'Pausa (Espacio)';
 {const u=sim.previewUndo(),b=el('undo');b.hidden=!turns||briefing;b.disabled=!u.ok;b.title=u.ok?'Deshacer la última acción (U o Ctrl+Z) · '+u.steps+(u.steps===1?' paso':' pasos'):u.reason==='noticed'?crew('No se puede deshacer: un vigilante ha notado algo'):'Nada que deshacer en este turno';}
 el('pause-label').textContent=turns?(turnReady?(visibleNames.length?'EN VISIÓN · ACABAR':'ACABAR TURNO'):'Resolviendo…'):s.paused?'Ejecutar':'Pausa';el('pause-icon').textContent=turns?'»':s.paused?'▶':'Ⅱ';el('pause').dataset.running=String(!s.paused);el('pause').dataset.watched=String(!!visibleNames.length);el('pause').disabled=!active||!turnReady;const endTop=el('end-turn-top');endTop.hidden=!turns;endTop.disabled=!active||!turnReady;endTop.title=turnReady?(sightWarning||'Acabar turno (Espacio)'):'Esperando a que termine la fase en curso';
 for(const id of ['both','append','hold','go','stop'])el(id).hidden=turns;
 const watch=el('overwatch'),a=agents[0];watch.hidden=!turns;watch.setAttribute('aria-pressed',String(!!a.overwatch));watch.disabled=!turns||!active||!turnReady||a.hp<=0||(!a.overwatch&&(a.ap<AP_COST.overwatch||a.loadout.magazine===0));watch.title=a.overwatch?'Cancelar reserva y recuperar 2 AP':'Reservar 2 AP para un disparo de reacción (O)';watch.dataset.tip=a.overwatch?'Cancelar reserva · O':'Overwatch · O · 2 AP';
 const reloadButton=el('reload-weapon'),plan=sim.previewReload();reloadButton.disabled=!active||!plan?.ok;reloadButton.dataset.jammed=String(plan?.jammed===true);reloadButton.title=reloadButton.dataset.tip=plan?.ok?(plan.jammed?'Despejar el arma encasquillada · R · '+plan.ap+' AP':turns?'Recargar · R · '+plan.ap+' AP':'Recargar en pausa · R'):(s.selected===-1?'Selecciona un operativo':({full:'Cargador lleno',reserve:'Sin munición de reserva',budget:'AP insuficientes',pause:'Pausa para recargar'}[plan?.reason]||'Recarga no disponible'));
 for(let n=0;n<units.length;n++){const [hp,state,danger,ap,reserved,magazine,ammoReserve]=units[n];const ammo=el('unit-ammo-'+n),loadout=s.agents[n].loadout,weapon=activeWeapon(loadout);const capacity=isUnidentifiedSlot(loadout.slots[loadout.activeSlot])?'???':weapon.capacity;const slotNow=loadout.slots[loadout.activeSlot],round=nextRound(slotNow);ammo.textContent=loadout.weapon?magazine+'/'+capacity+' · '+ammoReserve:'Sin arma';ammo.dataset.round=round?.quality??'';ammo.dataset.roundName=round?.abbr??'';ammo.dataset.empty=String(magazine===0);ammo.title=!loadout.weapon?'Manos vacías':equipmentSlotLabel(slotNow)+' · Cargador: '+magazine+'/'+capacity+' · Reserva: '+ammoReserve+(round?'\nSiguiente: '+round.short+' — '+round.note+'\nOrden: '+magazineOrder(slotNow):'');el('unit-ap-'+n).hidden=!turns;const apMax=sim.state.agents[n].apMax;el('unit-ap-'+n).textContent=turns?ap+'/'+apMax+' AP':'';el('unit-ap-'+n).title=turns&&woundApPenalty(s.agents[n])?'Heridas graves: −1 AP al comenzar la próxima ronda.':'';const pips=el('unit-pips-'+n);pips.hidden=!turns;pips.style.gridTemplateColumns='repeat('+apMax+',minmax(0,1fr))';for(let i=0;i<pips.children.length;i++)pips.children[i].hidden=i>=apMax;const reserve=turns&&reserved?AP_COST.overwatch:0;const reserveLabel=el('unit-reserve-'+n);reserveLabel.hidden=!reserve;reserveLabel.textContent=reserve?'+'+reserve+' reserva':'';reserveLabel.title=reserve?reserve+' AP reservados para Overwatch':'';for(let i=0;i<pips.children.length;i++){const pip=pips.children[i];pip.classList.toggle('spent',i>=ap&&i<apMax);pip.classList.toggle('reserved',i>=ap&&i<Math.min(apMax,ap+reserve));}pips.title=turns?ap+' AP disponibles'+(reserve?' · '+reserve+' AP reservados para Overwatch':''):'';el('a'+n).setAttribute('aria-pressed',String(s.selected===n||s.selected===-1));el('a'+n).dataset.danger=String(danger||hp*2<s.agents[n].maxHp);el('a'+n).dataset.unitCondition=hp<=0?'down':danger?'exposed':hp*2<s.agents[n].maxHp?'wounded':reserved?'overwatch':'ready';el('unit-state-'+n).textContent=state;el('a'+n).dataset.routine=String(state==='Listo'&&!danger&&hp===s.agents[n].maxHp);const meter=el('unit-hp-'+n),maxHp=s.agents[n].maxHp;if(meter.max!==maxHp)meter.max=maxHp;meter.value=hp;el('unit-health-'+n).textContent=Math.round(hp*100/maxHp)+'%';}
 for(let n=0;n<units.length;n++){
  const callsign=operativeCallsign(s.agents[n]),unit=el('a'+n),unitName=unit.querySelector('.unit-name');
  if(unitName?.firstChild?.nodeType===Node.TEXT_NODE)unitName.firstChild.nodeValue=callsign;
  unit.setAttribute('aria-label','Seleccionar '+callsign);
  el('unit-hp-'+n).setAttribute('aria-label','Salud '+callsign);
  el('dossier-'+n).setAttribute('aria-label','Inventario de '+callsign);
  el('dossier-'+n).title='Inventario de '+callsign+' · I';
  const source=currentSight[n],watched=!!source&&(source.guards+source.cameras)>0;
  el('a'+n).dataset.watched=String(watched);
  el('unit-state-'+n).textContent=(watched?'EN VISIÓN':units[n][1])+(armorTag(s.agents[n])?' · '+armorTag(s.agents[n]):'');
  el('a'+n).title=watched?'Bajo visión ahora: '+[source.guards&&source.guards+crew(' vigilante'+(source.guards===1?'':'s')),source.cameras&&source.cameras+' cámara'+(source.cameras===1?'':'s')].filter(Boolean).join(' y '):'';
 }
 el('both').setAttribute('aria-pressed',String(s.selected===-1));el('quiet').setAttribute('aria-pressed',mixed?'mixed':String(quiet));el('append').setAttribute('aria-pressed',String(appendMode));renderStatusSegments(el('status'),status);el('mobile-field-message').textContent=s.message;el('mobile-field-detection').textContent=detectionStatus(s);
 const hackIndex=(s.selected===-1?s.agents.map((_,i)=>i):[s.selected]).find(i=>sim.previewHack(i)?.ok),hackPlan=hackIndex===undefined?sim.previewHack(s.selected===-1?0:s.selected):sim.previewHack(hackIndex),hackButton=el('hack');hackButton.disabled=!active||hackIndex===undefined;const hackTip=hackIndex!==undefined&&hackPlan.keycard?'Abrir con tarjeta de acceso'+(turns?' · '+hackPlan.ap+' AP':'')+' · F':hackIndex!==undefined?'Hackear '+({terminal:'terminal',computer:'ordenador',lock:'cerradura',alarm:'panel de alarma',breaker:'cuadro eléctrico (apagón)'}[hackPlan.kind])+(turns?' · '+hackPlan.ap+' AP':' · '+hackPlan.seconds.toFixed(1)+' s')+' · F':({busy:'Hackeo en curso',budget:'AP insuficientes: '+hackPlan?.ap+' AP',phase:'Espera a tu fase'}[hackPlan?.reason]||'Ningún sistema técnico al alcance');if(hackButton.dataset.tip!==hackTip){hackButton.dataset.tip=hackTip;hackButton.title=hackTip;}
 const tdIndex=(s.selected===-1?s.agents.map((_,i)=>i):[s.selected]).find(i=>sim.previewTakedown(i)?.ok),tdPlan=tdIndex===undefined?sim.previewTakedown(s.selected===-1?0:s.selected):sim.previewTakedown(tdIndex),tdButton=el('takedown');const hideIndex=(s.selected===-1?s.agents.map((_,i)=>i):[s.selected]).find(i=>sim.previewHide(i)?.ok),hidePlan=hideIndex===undefined?null:sim.previewHide(hideIndex),stash=tdIndex===undefined&&hidePlan?.action==='stash';const dragIndex=tdIndex===undefined&&!stash?(s.selected===-1?s.agents.map((_,i)=>i):[s.selected]).find(i=>sim.previewDrag(i)?.ok):undefined,dragPlan=dragIndex===undefined?null:sim.previewDrag(dragIndex),hideOnly=tdIndex===undefined&&!dragPlan&&hidePlan,hushIndex=hushBy(),hushPlan=hushIndex<0?null:sim.previewHush(hushIndex),tdLabel=hushPlan?'Dormirlo':stash?'Guardar':dragPlan?(dragPlan.action==='drop'?'Soltar':'Arrastrar'):hideOnly?(hidePlan.action==='exit'?'Salir':'Esconderse'):'Derribo';if(el('takedown-label').textContent!==tdLabel)el('takedown-label').textContent=tdLabel;tdButton.disabled=!active||(!hushPlan&&tdIndex===undefined&&!dragPlan&&!hidePlan);const hideTip=hidePlan?({stash:'Esconder el cuerpo en el archivador',enter:'Esconderse en el archivador: invisible hasta moverse o actuar',exit:'Salir del escondite'}[hidePlan.action]+(turns&&hidePlan.ap?' · '+hidePlan.ap+' AP':'')+' · T'):'';const tdTip=hushPlan?'Dormirlo otra vez'+(hushPlan.ap?' · '+hushPlan.ap+' AP':'')+(hushPlan.odds?' · '+hushPlan.odds+' % de matarlo':'')+' · T':stash?hideTip:hideOnly?hideTip:dragPlan?(dragPlan.action==='drop'?'Soltar el cuerpo · T':'Arrastrar el cuerpo'+(turns?' · '+dragPlan.ap+' AP':'')+' · T'):tdIndex!==undefined?takedownName(tdPlan)+(turns?' · '+tdPlan.ap+' AP':'')+' · Ruido '+tdPlan.noiseRadius.toFixed(2)+' u · T':({aware:crew('El vigilante te ha visto: no hay derribo'),busy:'Hackeo en curso',budget:'AP insuficientes: '+tdPlan?.ap+' AP',phase:'Espera a tu fase'}[tdPlan?.reason]||crew('Ningún vigilante desprevenido al alcance'));if(tdButton.dataset.tip!==tdTip){tdButton.dataset.tip=tdTip;tdButton.title=tdTip;}
 const lureA=s.agents[lureAgent()],lureLeft=lureA?.hp>0?lureA.lures:0;if(lureMode&&(!active||!lureLeft))lureMode=false;const lureButton=el('lure');lureButton.disabled=!active||!lureLeft;lureButton.setAttribute('aria-pressed',String(lureMode));const lureTip=lureLeft?'Señuelo: lanza un ruido a un punto visible · quedan '+lureLeft+' · V':'Sin señuelos';if(lureButton.dataset.tip!==lureTip){lureButton.dataset.tip=lureTip;lureButton.title=lureTip;}
 const smokeA=s.agents[smokeAgent()],smokeLeft=smokeA?.hp>0?smokeA.smokes:0;if(smokeMode&&(!active||!smokeLeft))smokeMode=false;const pairButton=el('cover-me');if(coverMeMode&&(!active||!turns))coverMeMode=false;pairButton.hidden=!turns;pairButton.disabled=!active;pairButton.setAttribute('aria-pressed',String(coverMeMode));const smokeButton=el('smoke');smokeButton.disabled=!active||!smokeLeft;smokeButton.setAttribute('aria-pressed',String(smokeMode));const smokeTip=smokeLeft?'Humo: una nube que corta la visión '+SMOKE.rounds+' turnos'+(turns?' · '+AP_COST.smoke+' AP':'')+' · B':'Sin granadas de humo';if(smokeButton.dataset.tip!==smokeTip){smokeButton.dataset.tip=smokeTip;smokeButton.title=smokeTip;}
 el('door').disabled=!active||!nearby.length;el('door-label').textContent=label;el('door').title=nearby.length?'Interaccionar con puerta cercana (E)':'Ninguna puerta al alcance';el('door').dataset.tip=nearby.length?label+' puerta · E':'Puerta fuera de alcance';
 el('hold').setAttribute('aria-pressed',holds===agents.length?'true':holds?'mixed':'false');el('hold').disabled=!active;el('go').disabled=!active||!marked.length||ready!==marked.length;
 paintGaitButton(el('gait'),agents);for(const id of ['quiet','gait','append','stop'])el(id).disabled=!active||!turnReady;el('quiet').disabled=!active||!turnReady||(turns&&agents[0].ap<1);
 el('sync-status').textContent=turns?(turnReady?operativeCallsign(a)+' · '+a.ap+' AP':'Resolviendo…'):marked.length?'Espera: '+ready+'/'+marked.length+' listos':'Sin puntos de espera';
}
function select(i){clearPreview();sim.select(i);tone(550);sync();}
function toggle(){if(briefing)return;clearPreview();initialStandby=false;if(sim.state.phase==='active'){if(sim.state.mode==='turns'){if(sim.endTurn())tone(300);}else{sim.state.paused=!sim.state.paused;tone(300);}sync();}}
el('end-turn-top').onclick=()=>{toggle();focusGame();};
const lootDialog=createLootDialog(el('loot-dialog'),{getSim:()=>sim,commit:(index,selection)=>{clearPreview();const ok=sim.searchBody(index,selection);tone(ok?300:125);sync();return ok;},focus:focusGame,figure:g=>{const file=g&&crewFigure(g.profile?.id,crewLook(sim.state.guards,g));return file?{url:assetUrl(import.meta.env.BASE_URL+'art/enemies/'+file)}:g?rivalFigure(g):null;}});
const bodyPicker=createBodyPicker();document.body.append(bodyPicker.dialog);bodyPicker.dialog.addEventListener('close',focusGame);
function screenBox(points){
 const r=el('game').querySelector('canvas').getBoundingClientRect(),kx=r.width/viewportW,ky=r.height/viewportH;
 const xs=points.map(p=>r.left+((p.x*S-view.x)*view.zoom+viewportW/2)*kx),ys=points.map(p=>r.top+((p.y*S-view.y)*view.zoom+viewportH/2)*ky),half=S*.6*view.zoom*ky;
 return {x:(Math.min(...xs)+Math.max(...xs))/2,top:Math.min(...ys)-half,bottom:Math.max(...ys)+half};
}
// With several bodies at hand the player chooses; with one it opens at once.
// Pointing at a body already says which, unless others lie on the same spot.
function lootBody(index=sim.state.selected,guard=undefined,spot=null){
 if(briefing||sim.state.phase!=='active')return;
 const bodies=(sim.state.agents[index]?bodiesInReach(sim,index):[]).filter(b=>!spot||spot.includes(b.index)),turns=sim.state.mode==='turns';
 if(!needsBodyChoice(bodies)||guard!==undefined&&!bodies.some(b=>b.index===guard)){openBodyLoot(index,guard);return;}
 clearPreview();if(!turns){sim.state.paused=true;sync();}
 bodyPicker.open(bodies,{art:g=>rivalFigure(g,true),at:screenBox(bodies.map(b=>b.guard)),pick:i=>openBodyLoot(index,i)});
}
function openBodyLoot(index,guard){if(briefing||sim.state.phase!=='active')return;const selection=guard===undefined?null:{guard},plan=sim.previewSearch(index,selection);if(!plan)return;if(plan.canSelect){clearPreview();if(sim.state.mode==='realtime'){sim.state.paused=true;sync();}lootDialog.open(index,plan.guard);return;}if(!plan.ok)return;clearPreview();const ok=sim.searchBody(index,{guard:plan.guard});tone(ok?300:125);sync();}
function reloadWeapon(){const index=sim.state.selected;inventoryAction('reload',index,()=>sim.reload(index));}
function overwatch(){clearPreview();tone(sim.toggleOverwatch()?440:125);sync();}
function gait(){clearPreview();const next=sim.toggleGait();tone(next?next==='run'?320:260:125);sync();}
function quiet(){clearPreview();sim.toggleCrouch();tone(240);sync();}
function append(){if(sim.state.mode==='turns')return;appendMode=!appendMode;sync();}
function stop(){sim.stop();tone(180);sync();}
function hold(){tone(sim.hold()?280:125);sync();}
function go(){tone(sim.release()?660:125);sync();}
let lureMode=false;
function lureAgent(){const s=sim.state;return s.selected===-1?s.agents.findIndex(a=>a.hp>0&&a.lures>0):s.selected;}
function toggleLure(){const i=lureAgent(),a=sim.state.agents[i];lureMode=!lureMode&&!!a&&a.hp>0&&a.lures>0&&sim.state.phase==='active';if(lureMode)smokeMode=coverMeMode=false;clearPreview();tone(lureMode?420:200);sync();}
let smokeMode=false,smokeAim=null;
function toggleCoverMe(){coverMeMode=!coverMeMode&&sim.state.mode==='turns'&&sim.state.phase==='active'&&!briefing;if(coverMeMode)lureMode=smokeMode=false;clearPreview();if(coverMeMode)sim.state.message='Cúbreme: señala adónde corre '+(sim.selection()[0]?.name??'el operativo')+'.';tone(coverMeMode?420:200);sync();}
{const b=document.createElement('button');b.id='cover-me';b.type='button';b.className='action';b.hidden=true;b.setAttribute('aria-pressed','false');b.title=b.dataset.tip='Cúbreme: uno corre y el otro dispara para cubrirle · K';b.innerHTML='<span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2"/><path d="M6 8v5l-3 5m3-5 4 5M6 10l4 1"/><path d="M13 7h8m-8 5h5m-5 5h8"/></svg></span><span class="action-name">Cúbreme</span><kbd aria-hidden="true">K</kbd>';b.onclick=()=>{toggleCoverMe();focusGame();};el('overwatch').after(b);}
function smokeAgent(){const s=sim.state;return s.selected===-1?s.agents.findIndex(a=>a.hp>0&&a.smokes>0):s.selected;}
function toggleSmoke(){const a=sim.state.agents[smokeAgent()];smokeMode=!smokeMode&&!!a&&a.hp>0&&a.smokes>0&&sim.state.phase==='active';if(smokeMode)lureMode=coverMeMode=false;smokeAim=null;clearPreview();tone(smokeMode?420:200);sync();}
function smokeHover(x,y){const plan=sim.previewSmoke(smokeAgent(),x,y),node=el('move-preview');smokeAim={x,y,ok:!!plan?.ok,r:SMOKE.radius};node.hidden=false;node.dataset.affordable=String(!!plan?.ok);
 node.textContent=plan?.ok?'Granada de humo'+(plan.ap?' · '+plan.ap+' AP':'')+' · corta la visión · clic para lanzar':({range:'Humo: fuera de alcance (máx. '+SMOKE.range+' casillas)',blocked:'Humo: sin línea de visión',empty:'Sin granadas de humo',budget:'Humo: AP insuficientes',phase:'Espera a tu fase',busy:'Operativo ocupado'}[plan?.reason]||'Humo no disponible');
 setFieldCursor(plan?.ok?'interact':'blocked');}
// Smoke clouds: drifting puffs over the actors, thinning out as the cloud expires.
// Air vents: a floor grate at each end; when the selected operative stands on
// one, a dotted line shows where the crawl comes out.
function drawVents(g,s){
 const sel=s.selected>=0?sim.previewVent(s.selected):null;
 for(const v of s.vents||[])for(const e of v.ends){
  drawVentHatch(g,e,S,ventEndpointRole(e,sel));
 }
 if(sel?.ok){const a=sel.entry,b=sel.exit,n=Math.max(2,Math.round(Math.hypot(b.x-a.x,b.y-a.y)*2));g.fillStyle(0x9fd6e0,.7);for(let i=1;i<n;i++)g.fillCircle((a.x+(b.x-a.x)*i/n)*S,(a.y+(b.y-a.y)*i/n)*S,1.8);g.lineStyle(2,0x9fd6e0,.9);g.strokeCircle(b.x*S,b.y*S,S*.42);}
}
// Floating guard barks: spawned on alert changes, follow the guard, fade out.
const facesHeard=new WeakSet(),barkModes=new WeakMap(),barks=[];let barkCount=0,heardOfUs=null;
// One line every few seconds, each in turn, for as long as they are left alone.
const talked=new WeakMap();
function smallTalk(g,i){
 if(!onBreak(g)||g.break.kind!=='chat')return null;
 let t=talked.get(g);if(t?.of!==g.break){t={of:g.break,from:visualTime,step:-1};talked.set(g,t);}
 const step=Math.floor((visualTime-t.from)/2.6);if(step===t.step)return null;t.step=step;return chatLine(g,i,step,sim.state.breaks?.seed);
}
// Lamps that still burn, plus whatever a shot lights up for an instant.
function lightTheNight(s,geometry){
 nightLights=burningLamps(resolveLevel(sim.level??sim.scenario),sim);if(!glow)return;glow.clear();
 for(const shot of frameShots){
  const power=flashOf(shot,visualTime);if(power<=0)continue;
  const quiet=!shot.hostile&&isSuppressor(activeWeapon(s.agents[shot.sourceIndex]?.loadout)?.accessory),reach=quiet?1.3:3.6,at={x:shot.from.x,y:shot.from.y};
  nightLights=[...nightLights,{...at,radius:reach*1.3,strength:.5*power}];
  if(!reducedMotion.matches)drawBurst(glow,geometry,at,S,{power:quiet?power*.5:power,reach});
 }
}
// The two of them, under their breath. The line follows whoever says it.
const crewTalks=new WeakMap(),murmurs=[];
// The first nights, with somebody telling how it goes (firstNight.js).
let guide=null,lesson=null,hint=null;const nights=new WeakMap();
const theGuide=()=>guide??=readGuide(deploymentStorage());
function teach(s,observed){
 const told=theGuide();if(!told.on){lesson?.node.destroy();lesson=null;return false;}
 if(!nights.has(s))nights.set(s,startNight());
 const line=nightLine(nights.get(s),told,sim,visualTime,{sees:g=>observed.has(g),learnt:()=>writeGuide(deploymentStorage(),told)});
 if(lesson&&lesson.key!==line?.key){lesson.node.destroy();lesson=null;}
 if(!line)return false;
 lesson??={key:line.key,node:premiumScene.add.text(0,0,line.text,{fontFamily:'system-ui,sans-serif',fontSize:'14px',color:'#fff3d2',backgroundColor:'#2b1d0ef2',padding:{x:10,y:7},wordWrap:{width:270}}).setDepth(9)};
 const m=line.agent,w=camera.worldView,px=w.width/Math.max(1,el('game').clientWidth),[x,y]=wordSpot({x:m.x*S,y:m.y*S},{w:lesson.node.width,h:lesson.node.height},s.agents.filter(a=>a!==m).map(a=>({x:a.x*S,y:a.y*S})),{x:w.x+230*px,y:w.y+50*px,w:w.width-240*px,h:w.height-110*px},S);lesson.node.setOrigin(0,0).setPosition(x,y);return true;
}
function roomHint(){
 const told=theGuide();let line=null;
 if(briefing&&told.on){const w=readEconomy(deploymentStorage()),c=readMercenaryClinicPatients(deploymentStorage());line=roomLine(told,selectingMission?'hub':'briefing',w,{rounds:Object.values(w.ammoStock??{}).reduce((n,v)=>n+(Number.isFinite(v)?v:Object.values(v??{}).reduce((m,k)=>m+(Number(k)||0),0)),0),hurt:Array.isArray(c)&&c.some(p=>p.hp<p.maxHp*.8||p.limbs),heat:heatLevel(normalizeHeat(w.mercenary?.heat)[HOME.city]??0)});}
 if(hint&&hint.dataset.key!==line?.key){hint.remove();hint=null;}
 if(!line||hint)return;
 hint=document.createElement('aside');hint.className='crew-hint';hint.dataset.key=line.key;hint.dataset.place=selectingMission?'hub':'briefing';
 const words=document.createElement('p'),who=document.createElement('strong'),ok=document.createElement('button'),hush=document.createElement('button');who.textContent=line.name;words.append(who,' '+line.text);
 ok.type=hush.type='button';ok.textContent='Vale';hush.textContent='Ya me apaño';
 ok.onclick=()=>{told.done.push(line.key);writeGuide(deploymentStorage(),told);roomHint();};hush.onclick=()=>{told.on=false;writeGuide(deploymentStorage(),told);roomHint();};
 hint.append(words,ok,hush);document.body.append(hint);
}
const hushMurmurs=()=>{for(const m of murmurs.splice(0))m.text.destroy();};
function murmur(s,observed){
 if(teach(s,observed))return hushMurmurs();
 if(!crewTalks.has(s))crewTalks.set(s,startTalk());
 const line=crewTalk(crewTalks.get(s),sim,visualTime,{sees:g=>observed.has(g),entry:!!entryOf(sim)});
 if(line){for(const m of murmurs)m.until=Math.min(m.until,visualTime+.3);murmurs.push({agent:line.agent,until:visualTime+line.seconds,text:premiumScene.add.text(0,0,line.text,{fontFamily:'monospace',fontSize:'11px',fontStyle:'italic',color:'#c9f3e2',backgroundColor:'#0e2a29e6',padding:{x:5,y:3}}).setOrigin(.5,1).setDepth(6)});}
 for(let i=murmurs.length-1;i>=0;i--){const m=murmurs[i],left=m.until-visualTime;
  if(left<=0||!s.agents.includes(m.agent)||m.agent.hp<=0||m.agent.downed){m.text.destroy();murmurs.splice(i,1);continue;}
  // Beside the speaker, on whichever side there is room, never over the other.
  const x=m.agent.x*S,far=x+S*.5+m.text.width*wordScale()>view.x+(viewportW/2-insets.right)/view.zoom;m.text.setOrigin(far?1:0,.5).setPosition(x+(far?-S*.5:S*.5),m.agent.y*S-S*.2).setScale(wordScale()).setAlpha(Math.min(1,left/.5));}
}
// Everything written over the field gives way to what matters more.
function partWords(){
 if(!premiumScene||briefing||lean)return;
 const figures=new Set(pops.map(p=>p.node)),nodes=[...figures,...riseNodes.values(),...barks.map(b=>b.text),...murmurs.map(m=>m.text)].filter(n=>n?.scene&&n.visible&&n.alpha>.05);if(nodes.length<2&&!nodes[0]?.climb)return;
 const climbs=spreadWords(nodes.map((n,i)=>{const b=n.getBounds();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,fixed:figures.has(n),held:n.climb??0};}),camera.worldView.y);
 nodes.forEach((n,i)=>{n.climb=climbs[i];if(climbs[i])n.y+=climbs[i];});
}
function updateBarks(s,observed){
 if(!premiumScene)return;
 if(!briefing)murmur(s,observed);
 s.guards.forEach((g,i)=>{const prev=barkModes.get(g);barkModes.set(g,g.mode);let line=g.dog?(prev!==g.mode&&g.mode==='combat'?'¡Guau!':null):barkFor(prev,g.mode,i*6+barkCount,g.profile?.id,{halt:!!g.haltWarning,why:g.why});if(!line&&g.dozing&&visualTime%6<.5&&!barks.some(b=>b.guard===g))line='Zzz…';if(prev==='patrol'&&g.mode==='investigate'&&Number.isFinite(g.tracked)&&g.tracked===s.turn?.round)line=g.dog?'¡Guau!':['¿Y estas huellas?','Por aquí ha pasado alguien.'][i%2];if(!line)line=smallTalk(g,i);if(!line||!observed.has(g))return;
  if(!g.dog&&heardOfUs!==economyRun){const known=bossGunBark(g.profile?.id,g.mode,economyRun);if(known){heardOfUs=economyRun;const wallet=readEconomy(deploymentStorage());line=bossGunCarrier(wallet)?known:witnessBark(readLastNight(deploymentStorage(),wallet.settled),g.profile?.id,g.mode)??line;}}
  if(g.face&&g.mode==='combat'&&!facesHeard.has(g)){facesHeard.add(g);line=faceLine(g)??line;}
  barkCount++;for(const b of barks)if(b.guard===g)b.until=Math.min(b.until,visualTime);
  const text=premiumScene.add.text(0,0,line,{fontFamily:'monospace',fontSize:'11px',color:g.haltWarning?'#ffe0a3':g.mode==='combat'?'#ffd2c8':'#fff1d0',backgroundColor:'#101a20e0',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(6);
  barks.push({guard:g,text,until:visualTime+BARK_SECONDS});});
 (s.civilians??[]).forEach((c,i)=>{const prev=barkModes.get(c);barkModes.set(c,c.mode);const line=civilianBark(prev,c.mode,i*3+barkCount);if(!line||!squadObservesGuard(sim,c))return;
  barkCount++;for(const b of barks)if(b.guard===c)b.until=Math.min(b.until,visualTime);
  barks.push({guard:c,civilian:true,text:premiumScene.add.text(0,0,line,{fontFamily:'monospace',fontSize:'11px',color:'#ffe0a3',backgroundColor:'#101a20e0',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(6),until:visualTime+BARK_SECONDS});});
 for(let i=barks.length-1;i>=0;i--){const b=barks[i],left=b.until-visualTime;
  if(left<=0||(b.civilian?!s.civilians?.includes(b.guard)||b.guard.mode==='subdued'||!squadObservesGuard(sim,b.guard):!s.guards.includes(b.guard)||b.guard.hp===0||!observed.has(b.guard))){b.text.destroy();barks.splice(i,1);continue;}
  b.text.setPosition(b.guard.x*S,b.guard.y*S-S*.62).setScale(wordScale()).setAlpha(Math.min(1,left/.5));}
}
function drawSmoke(g,s){
 g.clear();
 for(const c of s.smokes||[]){
  const fade=Math.min(1,c.left/Math.max(.001,c.total)*2.5),r=c.r*S,still=reducedMotion.matches;
  g.fillStyle(0x9aa6ab,.26*fade);g.fillCircle(c.x*S,c.y*S,r);
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2+(still?0:visualTime*.12),d=r*(.58+.1*Math.sin(i*1.7+(still?0:visualTime*.5))),pr=r*(.36+.06*Math.sin(i*2.3+(still?0:visualTime*.7)));g.fillStyle(i%2?0xc3cdd0:0xaab5b9,.22*fade);g.fillCircle(c.x*S+Math.cos(a)*d,c.y*S+Math.sin(a)*d,pr);}
  g.fillStyle(0xd5dddf,.18*fade);g.fillCircle(c.x*S,c.y*S,r*.45);
 }
 if(smokeMode&&smokeAim){const col=smokeAim.ok?0xc9d6da:0xff7b6b;g.lineStyle(2,col,.85);g.strokeCircle(smokeAim.x*S,smokeAim.y*S,smokeAim.r*S);g.fillStyle(col,.10);g.fillCircle(smokeAim.x*S,smokeAim.y*S,smokeAim.r*S);}
}
function lureHover(x,y){const plan=sim.previewLure(lureAgent(),x,y),node=el('move-preview');node.hidden=false;node.dataset.affordable=String(!!plan?.ok);
 node.textContent=plan?.ok?'Señuelo'+(plan.ap?' · '+plan.ap+' AP':'')+' · quedan '+plan.lures+' · clic para lanzar':({range:'Señuelo: fuera de alcance (máx. 6 casillas)',blocked:'Señuelo: sin línea de visión',empty:'Sin señuelos',budget:'Señuelo: AP insuficientes',phase:'Espera a tu fase',busy:'Operativo ocupado'}[plan?.reason]||'Señuelo no disponible');
 setFieldCursor(plan?.ok?'interact':'blocked');}
function undoAction(){clearPreview();const ok=sim.undo();tone(ok?340:125);if(ok)writeSave();sync();}
// Somebody shouting in your arms comes before anything else this key does.
const hushBy=()=>!captiveAwake(sim.state)?-1:sim.state.agents.findIndex((a,i)=>(sim.state.selected===-1||sim.state.selected===i)&&a.dragging===sim.state.guards.indexOf(captiveMark(sim.state))&&sim.previewHush(i)?.ok);
function silentTakedown(){{const i=hushBy();if(i>=0){if(!briefing&&!sessionLocked()&&sim.hush(i)){tone(300);sync();focusGame();}return;}}const fight=attackPreview?.brawl?.guard??-1,aimed=attackPreview?.strikeAp?attackPreview.index:-1;clearPreview();if(fight>=0){const done=sim.brawl(fight);tone(done?300:125);sync();return;}if(aimed>=0){const done=sim.strike(aimed);tone(done?300:125);sync();return;}const s=sim.state,pool=s.selected===-1?s.agents.map((_,i)=>i):[s.selected],index=pool.find(i=>sim.previewTakedown(i)?.ok),dragger=index===undefined?pool.find(i=>sim.previewDrag(i)?.ok):undefined;const hider=pool.find(i=>sim.previewHide(i)?.ok),stash=index===undefined&&hider!==undefined&&sim.previewHide(hider).action==='stash';const ok=index!==undefined?sim.takedown(index):stash?sim.hide(hider):dragger!==undefined?sim.drag(dragger):hider!==undefined&&sim.hide(hider);tone(ok?300:125);sync();}
function hackTerminal(){clearPreview();const s=sim.state,index=(s.selected===-1?s.agents.map((_,i)=>i):[s.selected]).find(i=>sim.previewHack(i)?.ok);const ok=index!==undefined&&sim.hack(index);tone(ok?520:125);sync();}
function door(){clearPreview();const agents=sim.selection();const near=[...sim.doors.values()].sort((a,b)=>Math.min(...agents.map(p=>Math.hypot(p.x-a.x-.5,p.y-a.y-.5)))-Math.min(...agents.map(p=>Math.hypot(p.x-b.x-.5,p.y-b.y-.5))));const ok=near.some(d=>sim.interactDoor(d.x,d.y));tone(ok?340:125);sync();}
function showOperation(){refreshCampaign();const o=sim.operation;el('game').dataset.scenario=scenario.id;el('scenario-select').value=scenario.id;el('scenario-name').textContent=scenario.title;el('new-op').disabled=fixedScenario;el('retry-new').hidden=fixedScenario;el('op-form').hidden=fixedScenario;extraction=o.extraction;security=o.security;el('security-select').disabled=o.code===CLASSIC;el('security-select').value=security;el('game').dataset.security=security;for(const modifier of DIFFICULTY_MODIFIERS)el('difficulty-'+modifier.id).checked=hasDifficultyModifier(difficulty,modifier.id);el('game').dataset.difficulty=difficulty;el('game').dataset.guardCount=String(o.guardCount);el('op-security').textContent='Vigilancia: '+o.guardCount+' guardias'+(security==='reinforced'?' · Reforzada':'');el('op-label').textContent=sideJob?.rescue?'Rescate · '+sideJob.title:'Operación '+o.label;el('game').dataset.operation=String(o.code);el('game').dataset.extraction=o.extraction;el('game').dataset.exit=sim.exit.x+','+sim.exit.y;el('classic-op').disabled=o.code===CLASSIC;el('extraction-select').disabled=o.code===CLASSIC;el('extraction-select').value=extraction;el('mission-exit').textContent='EXTRACCIÓN · '+o.exitRoom.toUpperCase();if(beacon)refreshBeacon(beacon,sim,S);try{const url=launchUrl(launchParams);if(o.code===CLASSIC)url.searchParams.delete('op');else url.searchParams.set('op',String(o.code));if(extraction==='alternate')url.searchParams.set('ex','alt');else url.searchParams.delete('ex');if(security==='reinforced')url.searchParams.set('sec','high');else url.searchParams.delete('sec');if(difficulty!=='standard')url.searchParams.set('difficulty',difficulty);else url.searchParams.delete('difficulty');for(const key of [...launchParams.keys()])launchParams.delete(key);for(const [key,value] of url.searchParams)launchParams.append(key,value);rememberLaunch(launchParams);}catch{}}
function changeOperation(code,nextExtraction=code===CLASSIC?'standard':extraction,nextSecurity=code===CLASSIC?'standard':security){if(fixedScenario)return false;if(code===opCode&&nextExtraction===extraction&&nextSecurity===security)return true;if(!confirmWithdrawal())return false;opCode=code;extraction=nextExtraction;security=nextSecurity;reset();return true;}
function newOperation(){if(fixedScenario)return;const next=randomOperationCode();changeOperation(next===opCode?1000+(next-1000+1)%9000:next);}
function reset(mode=sim.state.mode,toSelection=false){if(!briefing&&sim.state.phase==='active'&&readEconomy(deploymentStorage()).personnelDeployment?.companyRevision!==undefined){confirmWithdrawal();return;}if(sideJob&&!briefing){if(sim.state.phase==='active'){confirmWithdrawal();return;}returnToMissionSelection();return;}if(!briefing&&sim.state.phase==='active'&&economyRun!==null){const bound=sideJobSettlement({success:false,roundsCarried:carriedRoundsEvidence(sim.state.agents),equipmentUse:missionEquipmentUse(sim.state.agents)},sideJob);const release=settleEconomyRun(deploymentStorage(),economyRun,bound.report,null,bound.context,sim.state.agents);if(!release.accepted&&release.record.issued===economyRun&&release.record.settled<economyRun){window.alert('No se pudo liberar el equipo de la operación.');return;}economyRun=null;}if(toSelection===true)selectingMission=true;else if(!briefing)selectingMission=false;briefing=true;clearPreview();if(typeof mode!=='string')mode=sim.state.mode;for(const sprite of actorSprites.values())sprite.destroy();actorSprites.clear();heldWeapons.clear();actorMotion=makeActorMotion();actionFeedback=makeActionFeedback();const deployment=captureDeployment(sim);sim=createMission();el('jammer-vega').checked=false;el('jammer-echo').checked=false;const wallet=readEconomy(deploymentStorage());restoreFiniteDeployment(sim,deployment,wallet);writeDeployment(deploymentStorage(),sim);frameClock.reset(performance.now());initialStandby=sim.state.mode==='realtime';showOperation();setPan(false);applyView(cameraModel.fit());reported=false;angles=new WeakMap();el("report").hidden=true;setReportBackground(el("report"),false);lastEvent=0;lastDoorEvent=0;lastWarningEvent=0;lastShot=0;shotAudio.reset();cueTracker.reset();(combatFx.reset(),blowFx.reset());frameShots=[];lastStatus="";appendMode=false;pulses=[];renderEconomyBalance();sync();}

// Mouse-operated commands return keyboard ownership to the tactical field. Keyboard users retain native button focus.
for(const root of [el('bar'),el('squad-hud')])root.addEventListener('click',e=>{if(e.detail>0&&e.target.closest('button')&&!el('operative-dossier').open)focusGame();});
const casingButton=document.createElement('button');casingButton.type='button';casingButton.id='collect-casings';casingButton.className='action';casingButton.hidden=true;casingButton.innerHTML='<span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="4" height="13" rx="1"/><path d="M4 15h4M11 18l3-12 4 1-3 12zM12 15l4 1M18 18l3-3"/></svg></span><span class="action-name">Casquillos</span>';casingButton.onclick=()=>inventoryAction('search',sim.state.selected,()=>sim.collectCasings());el('loot-body').after(casingButton);
 el('loot-body').onclick=()=>lootBody();el('gait').onclick=()=>{gait();focusGame();};el('reload-weapon').onclick=reloadWeapon;el('undo').onclick=()=>{undoAction();focusGame();};el('overwatch').onclick=overwatch;el('hold').onclick=hold;el('go').onclick=go;el('retry').onclick=reset;el('door').onclick=door;el('hack').onclick=hackTerminal;el('takedown').onclick=silentTakedown;el('lure').onclick=toggleLure;el('smoke').onclick=toggleSmoke;el('both').onclick=()=>select(-1);el('append').onclick=append;el('stop').onclick=stop;el('a0').onclick=()=>select(0);el('a1').onclick=()=>select(1);el('pause').onclick=toggle;el('quiet').onclick=quiet;el('restart').onclick=reset;el('new-op').onclick=newOperation;el('retry-new').onclick=newOperation;el('classic-op').onclick=()=>changeOperation(CLASSIC);
el('extraction-select').onchange=()=>{if(!changeOperation(opCode,el('extraction-select').value))el('extraction-select').value=extraction;};
el('security-select').onchange=()=>{if(!changeOperation(opCode,extraction,el('security-select').value))el('security-select').value=security;};
for(const modifier of DIFFICULTY_MODIFIERS){const checkbox=el('difficulty-'+modifier.id);checkbox.onchange=()=>{if(!briefing){checkbox.checked=hasDifficultyModifier(difficulty,modifier.id);return;}difficulty=toggleDifficultyModifier(difficulty,modifier.id,checkbox.checked);sim.state.difficulty=difficulty;showOperation();renderEconomyBalance();sync();};}
el('op-form').onsubmit=e=>{e.preventDefault();const input=el('op-code'),status=el('op-code-status'),code=parseOperationCode(input.value);if(code===null){input.setAttribute('aria-invalid','true');status.textContent='Código inválido. Usa BE-NNNN o cuatro cifras.';return;}input.removeAttribute('aria-invalid');if(changeOperation(code)){input.value='';status.textContent='Operación '+sim.operation.label+' cargada.';}else status.textContent='Se mantiene la operación actual.';};
el('op-code').oninput=()=>{el('op-code').removeAttribute('aria-invalid');el('op-code-status').textContent='';};
let scenarioNavigationPending=false;
async function navigateScenario(next){
 const select=el('scenario-select');
 if(scenarioNavigationPending)return;
 scenarioNavigationPending=true;
 const origin=sim,wasBriefing=briefing;
 try{
  // Do not settle a withdrawal, write a save or reload a protected document
  // until the original account's session has been revalidated.
  if(!await verifySessionNavigation()){
   select.value=scenario.id;
   if(selectingMission)el('selected-operation').textContent='No se ha podido verificar la sesión. Inténtalo de nuevo.';
   return;
  }
  const siteLock=freeOperationLock(next,readEconomy(deploymentStorage()).mercenary?.reputation??0);
  if(siteLock&&selectingMission)el('selected-operation').textContent=freeOperationLockLabel(siteLock);
  if(sim!==origin||briefing!==wasBriefing||siteLock||!confirmWithdrawal()){select.value=scenario.id;return;}
  const url=launchUrl(launchParams);
  for(const k of ['op','ex','sec','campaign','stage','followup','sidejob','sidejob_terms'])url.searchParams.delete(k);
  if(next!==BLACK_ENVELOPE_ID)url.searchParams.set('scenario',next);else url.searchParams.delete('scenario');
  abandoning=true;writeSave();void goToUrl(url.href);
 }finally{scenarioNavigationPending=false;}
}
el('scenario-select').onchange=()=>navigateScenario(el('scenario-select').value);
function returnToMissionSelection(){
 if(!confirmWithdrawal())return;
 if(sideSelection.requested||campaignStage!==null||followupId){navigateScenario(BLACK_ENVELOPE_ID);return;}
 reset(sim.state.mode,true);writeSave();if(comeHome())return;
 const operations=el('free-operations');
 operations.open=true;
 (el(scenario.button)??operations.querySelector('summary')).focus();
}
el('return-missions').onclick=returnToMissionSelection;
el('report-missions').onclick=returnToMissionSelection;
el('report-resume-save').onclick=()=>{const report=el('report');if(!report.hidden&&report.dataset.settlementPending==='true'){skipMainMenuOnce(sessionStorage);location.reload();}};
mountKnownMap({anchor:el('game').parentElement,getSim:()=>sim,getRecord:()=>contractRecord,canOpen:()=>(touchPhone.matches||desktopHudMedia.matches)&&!sessionLocked()&&!briefing&&sim.state.phase==='active',onOpen:()=>{cancelTouchOrders();clearPreview();},canFocus:()=>desktopHudMedia.matches||touchPhone.matches,onFocus:focusKnownObjective,onFocusPoint:focusKnownPoint});
showOperation();renderEconomyBalance();
function cone(g,geometry,remembered=false){if(g.hp===0)return;if(watching(g)){drawVisionFan(gfx,geometry,{x:g.x,y:g.y,angle:g.watch.angle,arc:WATCH.arc,range:watchReach(g,sim.guardReach(g)),samples:28,scale:S,style:{...watchStyle,edge:remembered?.6:1,fill:watchStyle.fill*(remembered?.45:1)*(reducedMotion.matches?1:.8+.2*Math.sin(visualTime*4))}});return;}const style=guardVisionStyle(g.mode);if(g.dog)drawVisionFan(gfx,geometry,{x:g.x,y:g.y,angle:g.angle,arc:Math.PI,range:DOG.scent,samples:32,scale:S,style});drawVisionFan(gfx,geometry,{x:g.x,y:g.y,angle:g.angle,arc:g.dog?DOG.arc:.62,range:g.dozing?DOZE_SIGHT:g.dog?DOG.sight:Math.min(4.3,breakSight(g)),samples:32,scale:S,style});}
// Sensors sweep with mission time; disabled sensors and compromised terminals turn grey/green.
// Noise bubbles grow from their source and fade; guards inside them investigate.
const NOISE_COLORS={lure:0x8fd3c4,takedown:0xb8a6e6,step:0xd9e6ee,door:0xe6c578,shot:0xff9a5c,hostile:0xff6b6b};
function drawNoise(s){
 for(const n of s.noises||[]){
  const age=Math.min(1,Math.max(0,(s.time-n.time)/NOISE_VISIBLE)),grow=Math.min(1,age*1.8),style=noiseVisual(n.kind,age);
  const color=NOISE_COLORS[n.kind]||0xffffff,x=n.x*S,y=n.y*S,r=n.radius*S*grow;
  if(style.outline>0){gfx.lineStyle(style.width,color,style.outline);gfx.strokeCircle(x,y,r);}
  if(style.fill>0){gfx.fillStyle(color,style.fill);gfx.fillCircle(x,y,r);}
  if(style.origin>0){gfx.lineStyle(1.5,color,style.origin);gfx.strokeCircle(x,y,5+grow*5);}
 }
}
function drawSecurity(s,geometry){
 for(const sensor of s.security.sensors){
  const x=sensor.x*S,y=sensor.y*S;
  const powered=sim.cameraPowered(sensor);
  if(powered&&sensor.active&&!(sensor.jamRounds>0))drawVisionFan(gfx,geometry,{x:sensor.x,y:sensor.y,angle:sensorAngle(sensor,s.time),arc:sensor.arc,range:sensor.range,samples:24,scale:S,style:sensorVisionStyle(sensor.alerted)});
  drawSecurityHardware(gfx,'sensor',powered?sensor:{...sensor,active:false},S);
 }
 for(const t of s.security.terminals){
  drawSecurityHardware(gfx,'terminal',t,S,ambientPulse(visualTime,reducedMotion.matches));
 }
 for(const c of s.security.computers)drawSecurityHardware(gfx,'computer',c,S,ambientPulse(visualTime,reducedMotion.matches));
 for(const p of s.security.alarms){const x=p.x*S,y=p.y*S,on=!p.hacked;drawSecurityHardware(gfx,'alarm',p,S);
  // During a general alarm, live panels pulse a wide halo: that is where to hack.
  if(on&&s.lockdown){const k=reducedMotion.matches?.5:(visualTime*1.4)%1;gfx.lineStyle(2,0xff5d5d,.75*(1-k));gfx.strokeCircle(x,y,14+k*18);gfx.lineStyle(1,0xff5d5d,.35);gfx.strokeCircle(x,y,14);}}
 // Breakers: a fuse box; tripped ones darken the rooms they power and the lamp
 // contours are redrawn to match (only when the set of tripped breakers changes).
 const tripped=(s.security.breakers||[]).filter(b=>b.hacked),event=activePowerEvent(s);
 if(event){const zones=event.zones.filter(z=>!tripped.some(b=>b.zones.includes(z)));if(zones.length)tripped.push({id:'ambient-power:'+zones.join(','),zones});}
 for(const b of tripped){gfx.fillStyle(0x03070a,.38);for(const [x,y] of breakerTiles(b))gfx.fillRect(x*S,y*S,S,S);}
 for(const b of s.security.breakers||[])drawSecurityHardware(gfx,'breaker',b,S);
 for(const c of s.security.charges||[])drawSecurityHardware(gfx,s.plan?.deed==='poison'?'cup':s.plan?.deed?'deed':s.plan?.haul?'haul':'charge',c,S,ambientPulse(visualTime,reducedMotion.matches));
 // Lamps within reach of a hand show a small bulb; a broken one leaves its pool dark.
 for(const l of s.security.lamps||[]){const x=l.x*S,y=l.y*S;if(l.hacked){gfx.fillStyle(0x03070a,.16);for(const k of [1,.72,.45])gfx.fillCircle(x,y,l.radius*S*k);gfx.lineStyle(1.5,0xb9c6c4,.5);for(const [dx,dy] of [[-4,2],[1,4],[4,-2]])gfx.lineBetween(x+dx,y+dy,x+dx+3,y+dy-2);}
  else if(s.phase==='active'&&!tripped.some(b=>b.zones.includes(l.zone))&&s.agents.some(a=>a.hp>0&&Math.hypot(a.x-l.x,a.y-l.y)<=2.6)){gfx.fillStyle(0x0b141a,.8);gfx.fillCircle(x,y,6);gfx.fillStyle(0xffdf9a,.95);gfx.fillCircle(x,y-1,3);gfx.fillRect(x-1.5,y+2,3,2);}}
 {const key=tripped.map(b=>b.id).join()+(s.security.lamps||[]).filter(l=>l.hacked).map(l=>l.id).join();if(lampScene&&key!==lampKey){lampKey=key;lampEdges?.destroy();lampEdges=drawLampEdges(lampScene);}}
 // Hiding spots: a small badge on each tall cabinet. Hollow teal = free,
 // filled teal = an operative inside, amber = a body stowed inside.
 for(const h of s.hideSpots||[]){const x=(h.x+.3)*S,y=(h.y-.34)*S;gfx.fillStyle(0x0b141a,.85);gfx.fillCircle(x,y,6);if(h.body!=null){gfx.fillStyle(0xe6c578,.9);gfx.fillCircle(x,y,3.5);}else if(h.occupant!=null){gfx.fillStyle(0x8fd3c4,.95);gfx.fillCircle(x,y,3.5);}else{gfx.lineStyle(1.5,0x8fd3c4,.8);gfx.strokeCircle(x,y,3.5);}}
 // A mark on whatever can still be gone through, once somebody is close to it.
 if(s.phase==='active')for(const d of s.drawers||[]){if(d.open||!d.told&&!s.agents.some(a=>a.hp>0&&Math.hypot(a.x-d.x,a.y-d.y)<=2.6))continue;const x=(d.x-.3)*S,y=(d.y-.34)*S;gfx.fillStyle(0x0b141a,.85);gfx.fillCircle(x,y,6);gfx.lineStyle(1.5,0xf3c873,.9);gfx.strokeRect(x-3,y-2.5,6,5);gfx.lineBetween(x-1,y,x+1,y);}
 for(const d of sim.doors.values())if(d.locked)drawSecurityHardware(gfx,'lock',{x:d.x+.5,y:d.y+.5},S);
 // Downloaded patrol data: each living guard's loop as a thin dashed route.
 if(s.security.patrolsRevealed)for(const g of s.guards){if(g.hp<=0||g.outside)continue;const pts=g.points.map(([px,py])=>({x:(px+.5)*S,y:(py+.5)*S}));for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if(pts.length===2&&i===1)break;const len=Math.hypot(q.x-p.x,q.y-p.y),n=Math.max(1,Math.floor(len/10));gfx.lineStyle(1.5,0xff9a75,.55);for(let k=0;k<n;k+=2){const t0=k/n,t1=Math.min(1,(k+1)/n);gfx.lineBetween(p.x+(q.x-p.x)*t0,p.y+(q.y-p.y)*t0,p.x+(q.x-p.x)*t1,p.y+(q.y-p.y)*t1);}}}
 for(const a of s.agents){if(!a.hack)continue;const p=1-a.hack.remaining/a.hack.total;gfx.lineStyle(3,0x8fd3ff,.95);gfx.beginPath();gfx.arc(a.x*S,a.y*S,22,-Math.PI/2,-Math.PI/2+2*Math.PI*p);gfx.strokePath();}
}
let frameShots=[];
const gaits=createGaits(),postures=makePostures();
// Everyone on the map gets their steps before they are first seen walking.
function prepareGaits(){
 gaits.frame();if(!premiumScene)return;const {guards,civilians}=sim.state;
 for(const g of [...guards,...(civilians??[])]){const pose=g.hp>0&&crewGuardPose(g.profile?.id,0,idleSheets,{look:crewLook(guards,g)});if(pose)gaits.prepare(premiumScene,pose.texture);}
}
// With their own motion sheet a rival fires from behind cover; the single
// crouching drawing has to stand up for it.
function rivalPosture(p,motion,fx,round){
 const low=!motion.moving&&rivalLow(p,sim.geometry,round),held=heldWeapon(p);
 return {low:low&&!motion.aiming&&!fx.shooting,motion:p.hp>0&&p.mode!=='subdued'?{moving:motion.moving,aiming:motion.aiming||fx.shooting||!low&&rousedRival(p),braced:low,running:rousedRival(p)||p.mode==='fleeing',stride:p.stride,armed:!!held&&!held.steel,fx:{...fx,reduced:reducedMotion.matches,dropping:postures(p,low,visualTime,reducedMotion.matches)}}:null};
}
function premiumActor(p,hostile,fx){
 const key=actorKey(p,hostile);if(!loadedSheets.has(key))return false;
 let sprite=actorSprites.get(p);
 if(!sprite){sprite=premiumScene.add.image(0,0,'premium-'+key,'idle').setDepth(2);actorSprites.set(p,sprite);}
 const s=sim.state,active=s.phase==='active'&&!s.paused&&(s.mode!=='turns'||s.turn.stage!=='player');
 const braced=!hostile&&bracedAngle(p)!==null;
 const motion=actorMotion.sample(p,visualTime,{active,crouch:braced||!!p.crouch,shooting:fx.shooting,reduced:reducedMotion.matches,travelPending:hostile||(!p.waiting&&!!p.route?.length)});
 const angle=angles.get(p)??p.angle??0,falling=p.hp===0&&fx.fall!==null&&fx.fall<1;
 // Down behind cover, up for the moment of the shot.
 const pose=actorPose(falling?{...p,hp:1}:braced&&!motion.aiming?{...p,crouch:true,target:null}:p,angle,motion.moving,motion.aiming,hostile);
 if(falling&&fx.fall>=.55){pose.frame='down';pose.rotation=(1-fx.fall)*.5;}
 else if(falling)pose.rotation+=fx.fall*.65;
 const family=!falling&&!p.downed&&!hostile&&p.loadout&&['idle','aim','walkA','walkB'].includes(pose.frame)?weaponPoseClass(activeWeapon(p.loadout)):null;
 const artAngle=directionalHeading.sample(p,angle);
 const crewArt=hostile?crewGuardPose(p.profile?.id,artAngle,idleSheets,{down:p.hp===0||p.mode==='subdued',fall:falling?fx.fall:null,look:crewLook(sim.state.guards,p),...rivalPosture(p,motion,fx,s.turn?.round)}):null;
 const idle=crewArt??(falling||p.downed?null:directionalIdlePose(key,pose,artAngle,idleSheets,hostile?p.profile?.id:undefined,family));
 const walk=falling||p.downed?null:directionalWalkPose(key,pose,artAngle,p.stride,walkSheets,family);
 const aim=falling||p.downed||hostile||!p.loadout||pose.frame!=='aim'?null:directionalAimPose(key,pose,artAngle,family,aimSheets);
 const squad=hostile?null:squadPose(squadArtKey(p),pose,artAngle,p.stride,squadSheets,{down:p.hp===0||!!p.downed,fall:falling?fx.fall:null,fx:{walking:p.gait==='walk'||p.carrying!=null||p.dragging!=null,shooting:fx.shooting,recoil:fx.recoil,reduced:reducedMotion.matches,hit:fx.hit,dropping:postures(p,/^(crouch|sneak)/.test(pose.frame),visualTime,reducedMotion.matches)}});
 const still=squad??aim??walk??idle;
 // Figures drawn only standing or crouching take their steps from that drawing.
 const step=motion.moving&&!motion.aiming&&!falling&&crewArt&&!crewArt.hand?gaits.pose(premiumScene,still.texture,still.frame,p.stride):null,directional=step?{...still,...step}:still;
 const texture=directional?.texture??'premium-'+key,frame=directional?.frame??pose.frame;
 applyActorFrame(sprite,{texture,frame,size:pose.size,directional:!!directional,falling,fallProgress:fx.fall,motionScale:motion.scale});
 // Directional guards reuse their own stance for travel until matching
 // walk art exists. A subtle stride-synced bob keeps the motion readable.
 const guardBob=!step&&!crewArt?.hand&&hostile&&idle&&motion.moving&&!falling?(motion.scale-1)*36:0;
 sprite.setPosition(p.x*S+fx.dx,p.y*S+fx.dy+guardBob).setRotation((directional?.rotation??pose.rotation)+(p.hp>0&&!p.downed?fx.tilt:0)).setFlipX(!!directional?.flip).setVisible(true).setAlpha(p.hidden!=null?.38:1);
 if(fx.hit>0)sprite.setTint(0xffd0b6);else if(p.disguised)sprite.setTint(0xe8b98c);else sprite.clearTint();
 if(p.surrendered&&!p.stashed){gfx.lineStyle(2,0xf2efe2,.85);gfx.strokeCircle(p.x*S,p.y*S,20);}
 sprite.setDepth(p.hp===0&&!falling?.5:2);
 if(squad&&!falling){const held=squadWeapon(p,pose);if(held){heldWeapons.draw(p,{x:sprite.x,y:sprite.y,scale:held.pistol?.78:.95,angle,size:pose.size,held,hand:squad.hand,recoil:reducedMotion.matches?0:fx.recoil,bodyRotation:sprite.rotation,alpha:sprite.alpha,tint:fx.hit>0?0xffd0b6:null});}}
 if(crewArt&&!falling)heldWeapons.draw(p,{hand:crewArt.hand??null,recoil:reducedMotion.matches?0:fx.recoil,bodyRotation:sprite.rotation,...(crewArt.hand?heldInMotion(p,crewArt.raised):{}),x:sprite.x,y:sprite.y+(crewArt.low?.09*pose.size:0),angle,size:pose.size,tint:fx.hit>0?0xffd0b6:null});
 return true;
}
function premiumProp(id,frame,x,y,size,visible=true,bounds=null,variant=null){
 const extra=OBSTACLE_FRAMES.includes(frame),authored=variant&&furnitureReady;
 if(!authored&&!(extra?obstaclesReady:loadedSheets.has('props')))return false;
 const texture=authored?'premium-furniture-variants':extra?'premium-obstacles':'premium-props',name=authored?variant:frame;
 let sprite=propSprites.get(id);if(!sprite){sprite=premiumScene.add.image(x,y,texture,name).setDepth(1);propSprites.set(id,sprite);}
 sprite.setTexture(texture,name).setPosition(x,y).setVisible(visible);if(bounds){sprite.setScale(Math.min(bounds.w*S/sprite.frame.realWidth,bounds.h*S/sprite.frame.realHeight));}else fitFrame(sprite,size);return true;
}
let setLayer=null,raisedLayer=null,glow=null,nightLights=[];
let skyGround=null,skyPrints=null,skyFall=null,skyKey='',skyVeil=[],skyOpen=[],skyAt=new Set();
const footprints=makePrints(),weatherAudio=makeWeatherAudio(),distantAudio=makeDistantAudio(effectsOutput);
function softLayer(name,kind,options,depth){
 const key='sky-'+name;if(!skyOpen.length||!premiumScene)return null;const field=softField(skyOpen,sim.w,sim.h,kind,options);
 if(premiumScene.textures.exists(key))premiumScene.textures.remove(key);const art=premiumScene.textures.createCanvas(key,field.width,field.height);if(!art)return null;
 art.context.putImageData(new ImageData(field.data,field.width,field.height),0,0);art.refresh();
 return premiumScene.add.image(0,0,key).setOrigin(0,0).setDisplaySize(sim.w*S,sim.h*S).setDepth(depth);
}
// The weather over whatever part of the plan has no roof.
function drawSky(s){
 if(!skyFall)return;const kind=briefing?null:s.sky??null,key=(kind??'')+'|'+(sim.scenario??'');skyFall.clear();
 if(key!==skyKey){
  skyKey=key;footprints.reset();skyGround.clear();skyPrints.clear();skyOpen=kind?skyTiles(sim,(x,y)=>floorKind(x,y,sim.level??sim.scenario)):[];skyAt=new Set(skyOpen.map(([x,y])=>x+','+y));
  const full=new Set(sim.geometry.obstacles.filter(o=>o.kind==='furniture').map(o=>Math.floor(o.x+o.w/2)+','+Math.floor(o.y+o.h/2)));
  paintGround(skyGround,skyOpen.filter(([x,y])=>!full.has(x+','+y)),kind,S);for(const layer of skyVeil)layer.destroy();skyVeil=kind==='snow'?[softLayer('snow',kind,{full,salt:40},-.48)]:kind==='fog'?[softLayer('fog-a',kind,{salt:60},2.9),softLayer('fog-b',kind,{salt:80},2.9)]:[];skyVeil=skyVeil.filter(Boolean);el('game').dataset.sky=kind??'';
 }
 if(!kind)return;const reduced=reducedMotion.matches;if(kind==='fog')skyVeil.forEach((v,i)=>{const t=reduced?0:visualTime;v.setPosition(Math.sin(t*.06+i*3)*S*.45,Math.cos(t*.045+i*2)*S*.2).setAlpha(.8+.2*Math.sin(t*.11+i*Math.PI));});
 drawWeather(skyFall,skyOpen,kind,S,visualTime,{reduced});
 if(kind==='snow'){footprints.walk([...s.agents,...s.guards,...(s.civilians??[])],(x,y)=>skyAt.has(x+','+y),visualTime);skyPrints.clear();footprints.draw(skyPrints,S,visualTime);}
 if(kind==='storm'&&!reduced){const {power}=lightningAt(visualTime);if(power>.02){glow.fillStyle(0xbfd6ff,.07*power);glow.fillRect(0,0,W,H);glow.fillStyle(0xd6e5ff,.2*power);for(const [x,y] of skyOpen)glow.fillRect(x*S,y*S,S,S);}}
}
const underRoof=()=>!sim.state.agents.some(a=>a.hp>0&&skyAt.has(Math.floor(a.x)+','+Math.floor(a.y)));
function refreshInterior(){
 interior.clear();let variants=0;
 const count=drawInterior(interior,sim,S,(p,size,bounds)=>{
  // Already in the picture, over its own tiles.
  if(setLayer&&!p.mounted)return true;
  const variant=furnitureReady?furnitureVariant(scenario.id,p,sim.operation?.code):null;
  const rendered=premiumProp('interior-'+p.x+'-'+p.y,p.frame,(bounds?bounds.x+bounds.w/2:p.x+(p.span||1)/2)*S,(bounds?bounds.y+bounds.h/2:p.y+.5)*S,size,true,bounds??(['parkedCar','railWagon'].includes(p.frame)?{w:p.span||1,h:1}:null),variant);
  if(rendered&&variant)variants++;
  return rendered;
 });
 el('game').dataset.interiorProps=String(count);el('game').dataset.interiorVariants=String(variants);
}
// A downed operative: a red ring that empties as they bleed out.
function drawBleed(x,y,left){
 const f=Math.max(0,Math.min(1,left)),pulse=reducedMotion.matches?1:.65+.35*Math.sin(visualTime*(f<.34?9:5)),r=21;
 overlay.lineStyle(2,0xff5a5a,.28*pulse);overlay.strokeCircle(x,y,r);
 if(f>0){overlay.lineStyle(3,0xff5a5a,.55+.4*pulse);overlay.beginPath();overlay.arc(x,y,r,-Math.PI/2,-Math.PI/2+f*Math.PI*2,false);overlay.strokePath();}
}
function drawSecurityDog(p,x,y,angle,fx){
 const down=p.hp===0,speed=p.route.length&&!down?Math.sin((p.stride||0)*13)*1.5:0;
 gfx.fillStyle(0x080e13,.45);gfx.fillEllipse(x,y+7,34,14);
 const animated=premiumScene?.textures.exists('security-dog-motion');
 if(animated||premiumScene?.textures.exists('security-dog')){
  const texture=animated?'security-dog-motion':'security-dog';
  let sprite=actorSprites.get(p);if(!sprite){sprite=premiumScene.add.image(0,0,texture,0);actorSprites.set(p,sprite);}
  const left=Math.cos(angle)<0,vertical=Math.abs(Math.sin(angle))>.7;
  if(animated){
   const s=sim.state,active=s.phase==='active'&&!s.paused&&(s.mode!=='turns'||s.turn.stage!=='player');
   const motion=actorMotion.sample(p,visualTime,{active,reduced:reducedMotion.matches,travelPending:!!p.route.length});
   const frame=dogMotionFrame(angle,p.stride,{moving:motion.moving,chasing:p.engaged,sniffing:p.mode==='investigate',attacking:fx.attacking,down,reduced:reducedMotion.matches});
   sprite.setTexture(texture,frame).setFlipX(false).setDisplaySize(DOG_ART_SIZE,DOG_ART_SIZE).setPosition(x,y).setRotation(0);
  }else sprite.setTexture(texture,vertical?1:0).setFlipX(left).setDisplaySize(39,39).setPosition(x,y+speed).setRotation(down?(left?-.65:.65):Math.sin(angle)*.25);
  sprite.setDepth(down?.5:2).setVisible(true).setAlpha(down?.65:1);
  if(fx.hit>0)sprite.setTint(0xffd0b6);else sprite.clearTint();
 }else{
  const dx=Math.cos(angle),dy=Math.sin(angle);gfx.fillStyle(0x725743);gfx.fillEllipse(x,y,down?28:25,down?12:17);gfx.fillStyle(0x302a24);gfx.fillCircle(x+dx*10,y+dy*10,8);gfx.fillStyle(0xb28758);gfx.fillCircle(x+dx*13,y+dy*13,5);
 }
 if(!down&&p.engaged){overlay.lineStyle(2,0xff9475,.85);overlay.strokeCircle(x,y,19);}
}
const fallenAt=new WeakMap();
// Somebody is about there: a soft ring, no face and no name.
function drawHeard(observed){
 for(const m of sim.heardMarks?.()??[]){
  if([...observed].some(g=>Math.hypot(g.x-m.x,g.y-m.y)<1.2))continue;
  const x=m.x*S,y=m.y*S,t=reducedMotion.matches?.5:visualTime/1.6%1;overlay.lineStyle(2,0xd9c9ff,.75);overlay.strokeCircle(x,y,7);overlay.fillStyle(0xd9c9ff,.35);overlay.fillCircle(x,y,7);overlay.lineStyle(1.5,0xd9c9ff,.6*(1-t));overlay.strokeCircle(x,y,8+t*15);
 }
}
function drawBodySign(p,x,y){
 const sign=bodySign(p,sim.state.turn?.round);if(!sign){fallenAt.delete(p);return;}
 if(sign==='stain'){
  if(!fallenAt.has(p))fallenAt.set(p,visualTime);const grown=reducedMotion.matches?1:(visualTime-fallenAt.get(p))/STAIN.seconds,drops=stainDrops(sim.state.guards.indexOf(p)+1,grown);
  gfx.fillStyle(STAIN.edge,.5);for(const d of drops)gfx.fillCircle(x+d.dx,y+9+d.dy,d.r+1);gfx.fillStyle(STAIN.color,.85);for(const d of drops)gfx.fillCircle(x+d.dx,y+9+d.dy,d.r);return;
 }
 if(sign==='stirring'){const beat=reducedMotion.matches?.6:.35+.35*Math.abs(Math.sin(visualTime*4));overlay.lineStyle(2,0xffc45e,beat);overlay.strokeEllipse(x,y+3,40,25);return;}
 for(const b of breaths(visualTime,reducedMotion.matches)){const u=x+b.dx,v=y+b.dy,k=b.size;overlay.lineStyle(1.4,0xcfe4ee,b.alpha);overlay.lineBetween(u-k,v-k,u+k,v-k);overlay.lineBetween(u+k,v-k,u-k,v+k);overlay.lineBetween(u-k,v+k,u+k,v+k);}
}
function actor(p,color,hostile=false){
 if(p.stashed){actorSprites.get(p)?.setVisible(false);return;}
 const fx=actorCombatFrame(frameShots,(hostile?sim.state.guards:sim.state.agents).indexOf(p),hostile,visualTime,reducedMotion.matches);
 const x=p.x*S+fx.dx,y=p.y*S+fx.dy,angle=angles.get(p)??p.angle??0,cs=Math.cos(angle),sn=Math.sin(angle);
 if(!hostile)drawActionFeedback(overlay,x,y,actionFeedback.sample(p,visualTime,reducedMotion.matches));
 if(p.dog){drawSecurityDog(p,x,y,angle,fx);return;}
 if(hostile&&p.hp===0)drawBodySign(p,x,y);
 if(!hostile&&p.downed)drawBleed(x,y,p.bleed/(sim.state.mode==='turns'?BLEED.rounds:BLEED.seconds));
 if(premiumActor(p,hostile,fx)){gfx.fillStyle(0x080e13,.45);if(p.hp>0&&!p.downed&&p.mode!=='subdued'){if(p.hidden==null)drawShadows(gfx,x,y+FEET,S,shadowsOf(p,nightLights,(a,b)=>sim.geometry.sight(a,b)),!!p.crouch);gfx.fillEllipse(x+1,y+FEET+1,27,11);}else gfx.fillEllipse(x+2,y+4,30,22);const layer=gfx;gfx=overlay;if(hostile&&p.hp>0){if((p.mode==='suspect'||p.mode==='combat')&&!p.haltWarning){gfx.lineStyle(2,0xff9475);gfx.strokeCircle(x,y,20);gfx.fillStyle(0xff9475);gfx.fillRect(x-2,y-32,4,9);gfx.fillCircle(x,y-20,2);}else if(p.mode==='investigate'){gfx.lineStyle(1,0xe7c06a,.8);gfx.strokeCircle(x,y,19);drawInvestigation(gfx,p,x,y);}}else if(hostile&&p.discovered){gfx.lineStyle(2,0xef5555,.75);gfx.strokeCircle(x,y,17);}gfx=layer;return;}
 if(p.hp===0&&(fx.fall===null||fx.fall>=.55)){gfx.fillStyle(0x111b21,.75);gfx.fillEllipse(x,y,29,15);gfx.lineStyle(2,0x74838b,.7);gfx.lineBetween(x-8,y-5,x+8,y+5);gfx.lineBetween(x-8,y+5,x+8,y-5);return;}
 const at=(f,l)=>({x:x+f*cs-l*sn,y:y+f*sn+l*cs});
 const line=(f,l,f2,l2,width,c)=>{const a=at(f,l),b=at(f2,l2);gfx.lineStyle(width,c);gfx.lineBetween(a.x,a.y,b.x,b.y);};
 const dot=(f,l,r,c)=>{const a=at(f,l);gfx.fillStyle(c);gfx.fillCircle(a.x,a.y,r);};
 const gait=p.route.length&&!p.waiting&&p.mode!=="suspect"?Math.sin((p.stride||0)*11)*4:0;
 gfx.fillStyle(0x080e13,.6);gfx.fillEllipse(x+3,y+5,31,24);
 line(-6,-5,-12+gait,-6,5,0x222c34);line(-6,5,-12-gait,6,5,0x222c34);
 line(-12+gait,-6,-15+gait,-6,4,0x10191f);line(-12-gait,6,-15-gait,6,4,0x10191f);
 line(-5,0,4,0,p.crouch?14:18,color);
 line(-3,-9,6,-9,5,0x344752);line(-3,9,6,9,5,0x344752);
 dot(6,0,p.crouch?6:7,hostile?0xbda18d:0x202d36);
 line(10,-3,10,3,2,hostile?0xf3c0a1:0x97d8da);
 if(!hostile){line(5,7,17,7,4,0x18232b);line(13,7,19,7,2,0x83919b);}
 if(hostile&&(p.mode==="suspect"||p.mode==="combat")){gfx.lineStyle(2,0xff9475);gfx.strokeCircle(x,y,20);gfx.fillStyle(0xff9475);gfx.fillRect(x-2,y-32,4,9);gfx.fillCircle(x,y-20,2);}
 if(hostile&&p.mode==="investigate"){gfx.lineStyle(1,0xe7c06a,.8);gfx.strokeCircle(x,y,19);}
}
function updateAngles(dt){if(sim.state.paused||sim.state.phase!=="active")return;for(const p of [...sim.state.agents,...sim.state.guards,...(sim.state.civilians??[])]){const goal=bracedAngle(p)??(p.angle||0),old=angles.get(p)??goal;const delta=Math.atan2(Math.sin(goal-old),Math.cos(goal-old));angles.set(p,old+delta*Math.min(1,dt*16));}}
let terrainFog,terrainSim=null,terrainAt=-Infinity,terrainMemory=null,terrainPaint='';
function paintTerrainFog(memory){
 const map=terrainMap(sim,memory,FACE),key='terrain-shade';let art=premiumScene.textures.exists(key)?premiumScene.textures.get(key):null;
 if(art&&(art.width!==map.width||art.height!==map.height)){premiumScene.textures.remove(key);art=null;}
 art??=premiumScene.textures.createCanvas(key,map.width,map.height);if(!art){terrainFog.setVisible(false);return;}
 const ctx=art.getContext(),image=ctx.createImageData(map.width,map.height);
 for(let i=0;i<map.alpha.length;i++){image.data[i*4]=8;image.data[i*4+1]=19;image.data[i*4+2]=29;image.data[i*4+3]=map.alpha[i];}
 ctx.putImageData(image,0,0);art.refresh();terrainFog.setTexture(key).setOrigin(0,0).setDisplaySize(sim.w*S,sim.h*S).setVisible(true);
}
function refreshTerrainFog(){
 if(!terrainFog)return;
 if(briefing){terrainFog.setVisible(false);terrainSim=null;terrainPaint='';return;}
 if(terrainSim===sim&&terrainMemory===sim.state.exploredTiles&&visualTime-terrainAt<.15)return;
 const changedSim=terrainSim!==sim;terrainSim=sim;terrainAt=visualTime;
 const memory=rememberTerrain(sim);terrainMemory=sim.state.exploredTiles;
 const stamp=[...memory.visible].sort((a,b)=>a-b).join(',')+'|'+terrainMemory.join(',');
 if(!changedSim&&stamp===terrainPaint)return;
 terrainPaint=stamp;paintTerrainFog(memory);
}
function renderObjectiveLabels(){
 const marks=!briefing&&desktopHudMedia.matches?knownObjectiveLabels(sim):[];
 for(const [id,node] of Object.entries(objectiveLabels)){
  const mark=marks.find(p=>p.id===id);
  if(!mark){node.setVisible(false);continue;}
  if(node.text!==mark.label)node.setText(mark.label);
  if(node.style.color!==mark.color)node.setColor(mark.color);
  const half=node.width/2+3;
  node.setPosition(Math.max(half,Math.min(W-half,mark.x*S)),mark.y*S<40?mark.y*S+35:mark.y*S-24).setVisible(true);
 }
 const stamp=marks.map(p=>p.id).join(',');
 if(el('game').dataset.knownObjectiveLabels!==stamp)el('game').dataset.knownObjectiveLabels=stamp;
}
let rescueLabel=null;
function renderRescueFigure(target,base,overlay){
 const captive=sim.state.rescue;if(!captive)return;
 let sprite=actorSprites.get(captive);
 if(!target||briefing){sprite?.setVisible(false);rescueLabel?.setVisible(false);return;}
 const down=target.hp<=0,texture=down?'rescue-down':'rescue-walk',premium=premiumScene?.textures.exists(texture);
 if(premium){
  const active=sim.state.phase==='active'&&!sim.state.paused&&(sim.state.mode!=='turns'||sim.state.turn.stage==='action');
  const gait=actorMotion.sample(target,visualTime,{active,travelPending:target.released&&target.leader!==null,reduced:reducedMotion.matches});
  const frame=down?undefined:rescueMotionFrame(target,gait.moving&&!reducedMotion.matches);
  if(!sprite){sprite=premiumScene.add.image(0,0,texture,frame).setDepth(2);actorSprites.set(target,sprite);}
  sprite.setTexture(texture,frame).setDisplaySize(52,52).setPosition(target.x*S,target.y*S).setDepth(down?.5:2).setVisible(true);
  base.fillStyle(0x10171c,.5);base.fillEllipse(target.x*S+1,target.y*S+8,27,11);
  el('game').dataset.rescueArt=down?'down':'animated';el('game').dataset.rescueFrame=String(frame??'down');
 }else{sprite?.setVisible(false);el('game').dataset.rescueArt='fallback';}
 drawRescueTarget(overlay,target,S,{figure:premium});
 if(!rescueLabel)rescueLabel=premiumScene.add.text(0,0,'',NAMEPLATE_STYLE).setOrigin(.5,0).setDepth(5);
 rescueLabel.setText(target.name.toUpperCase()).setPosition(target.x*S,target.y*S-39).setColor('#ead6a2').setVisible(!down);
}
function render(){fieldArt();ensureWalkArt(sim.state.agents);ensureIdleArt([...sim.state.agents,...sim.state.guards,...(sim.state.civilians??[])]);ensureAimArt(sim.state.agents);ensureSquadArt(sim.state.agents);refreshTerrainFog();renderObjectiveLabels();const s=sim.state,observed=new Set(observedGuards(sim));
 const sightClouds=smokeMode&&smokeAim?.ok?[...s.smokes,smokeAim]:s.smokes;
 const sightGeometry=smokeClippedGeometry(sim.geometry,sightClouds);
 movePops();moveRises();prepareGaits();frameShots=[...combatFx.active(visualTime),...blowFx.active(visualTime)];gfx.clear();overlay.clear();drawSmoke(smokeGfx,s);const base=gfx;if(!briefing)drawScars();lightTheNight(s,sightGeometry);drawSky(s);
 drawVents(gfx,s);
 for(const d of sim.doors.values())drawDoor(gfx,d,sim.cell(d.x,d.y-1)==='#'&&sim.cell(d.x,d.y+1)==='#',S,sim.doorTime,doorStyle(sim.scenario??'black-envelope'));
 refreshBeacon(beacon,sim,S);
 beacon.setAlpha(.85+.15*ambientPulse(visualTime,reducedMotion.matches));
 if(!s.rescueOnly&&!s.plan&&s.carrier===null){gfx.fillStyle(0xe5bd60,.12+ambientPulse(visualTime,reducedMotion.matches)*.08);gfx.fillCircle(sim.objective.x*S,sim.objective.y*S,19);gfx.lineStyle(1,0xeacb82,.7);gfx.strokeCircle(sim.objective.x*S,sim.objective.y*S,18);}
 if(intelAvailable(s)){const x=s.intel.x*S,y=s.intel.y*S;gfx.fillStyle(0x79c8d1,.22);gfx.fillCircle(x,y,17);gfx.lineStyle(2,0x91e4ed,.95);gfx.strokeCircle(x,y,12);gfx.lineBetween(x-6,y,x+6,y);gfx.lineBetween(x,y-6,x,y+6);}
 if(s.siege&&!siegeDone(s))drawSiegeRoom(gfx,s.siege);
 const dossierRendered=premiumProp('dossier',s.siege?'server':'dossier',sim.objective.x*S,sim.objective.y*S,s.siege?34:28,!s.rescueOnly&&!s.plan&&s.carrier===null);
 if(!s.rescueOnly&&!s.plan&&s.carrier===null&&!dossierRendered){gfx.fillStyle(0xecc36b);gfx.fillRect(sim.objective.x*S-11,sim.objective.y*S-8,22,16);gfx.lineStyle(1,0x785a26);gfx.lineBetween(sim.objective.x*S-11,sim.objective.y*S-8,sim.objective.x*S,sim.objective.y*S);}
 for(const g of observed)cone(g,sightGeometry);for(const g of rememberedWatches(s.guards,observed))cone(g,sightGeometry,true);
 drawAlarmRun(new Set(observed));
 drawSecurity(s,sightGeometry);
 // Draw the flashlight after the blackout overlay, only for observed guards.
 // Walls and smoke stop the beam just as they stop its detection in sim.
 for(const g of observed){
  const beam=sim.guardFlashlight(g);if(!beam)continue;
  drawVisionFan(gfx,sightGeometry,{x:g.x,y:g.y,...beam,samples:24,scale:S,style:{color:0xffe6aa,fill:.17,edge:.32}});
 }
 drawNoise(s);
 const selected=sim.selection();
 for(const a of s.agents)if(!selected.includes(a))drawAgentRoute(gfx,a,false,S);
 for(const a of selected)drawAgentRoute(gfx,a,true,S);
 heldWeapons.begin();
 for(const c of s.casings??[]){if(c.collected)continue;const q=casingSpot(c),x=q.x*S,y=q.y*S,u=Math.cos(q.turn)*3,v=Math.sin(q.turn)*3;overlay.lineStyle(4,0x151913,.8);overlay.lineBetween(x-u,y-v,x+u,y+v);overlay.lineStyle(2,0xe0bf6c,1);overlay.lineBetween(x-u*.85,y-v*.85,x+u*.85,y+v*.85);}
 for(const g of s.guards){if(!observed.has(g)){actorSprites.get(g)?.setVisible(false);continue;}actor(g,g.mode==="suspect"||g.mode==="combat"?0xce7659:0x925a50,true);gfx=overlay;if(!lean)drawBodySearchMarker(gfx,g,S);if(bodyPicker.hover===g){gfx.lineStyle(3,0xffc766,.95);gfx.strokeCircle(g.x*S,g.y*S,24);}drawGuardThreat(gfx,g);if(onBreak(g))drawBreak(gfx,g,S,visualTime,reducedMotion.matches);drawHeistMark(gfx,g);if(g===planMark(s))drawPlanMark(gfx,g);if(g.hp>0&&g.tacticalStep){gfx.lineStyle(2,0x9ab9df,.85);gfx.strokeCircle(g.x*S,g.y*S,20);}if(s.mode==='turns'&&patrolHesitating(g,s.turn.round)){gfx.lineStyle(2,0xe5c47d,.95);gfx.strokeCircle(g.x*S,g.y*S,23);gfx.lineBetween(g.x*S,g.y*S-29,g.x*S,g.y*S-24);}if(s.mode==='turns'&&guardDisrupted(g,s.turn.round)){gfx.lineStyle(2,0xe5c47d,.95);gfx.lineBetween(g.x*S-8,g.y*S+23,g.x*S+8,g.y*S+23);}if(g.hp>0&&g.hp<100){gfx.fillStyle(0x131b20);gfx.fillRect(g.x*S-12,g.y*S+18,24,3);gfx.fillStyle(0xdb8b6b);gfx.fillRect(g.x*S-12,g.y*S+18,24*g.hp/100,3);}gfx=base;}
 for(const c of s.civilians??[]){
  const seen=squadObservesGuard(sim,c);civilianTag(c,seen);
  if(!seen){actorSprites.get(c)?.setVisible(false);continue;}
  actor(c,0xb9c4a8,true);gfx=overlay;
  // Green ring: harmless. Amber with a mark: about to run for help.
  const afraid=c.mode==='scared'||c.mode==='fleeing',x=c.x*S,y=c.y*S;
  gfx.lineStyle(2,afraid?0xffc45e:0x9fd6a0,c.mode==='subdued'?.35:.8);gfx.strokeCircle(x,y,19);
  if(sim.state.civilians.indexOf(c)===civilianHover){gfx.lineStyle(2,0xffffff,.9);gfx.strokeCircle(x,y,23);}
  if(afraid){gfx.fillStyle(0xffc45e);gfx.fillRect(x-2,y-34,4,9);gfx.fillCircle(x,y-22,2);}
 }
 if(s.selected===-1&&el('game').dataset.selectedNameplate)el('game').dataset.selectedNameplate='';
 const plates=[];s.agents.forEach((a,i)=>{const x=a.x*S,y=a.y*S;actor(a,i===0?0x68c7bb:0x6498c7);gfx=overlay;const isSelected=s.selected===-1||i===s.selected,style=operativeVisual(i,isSelected,a);const nameplate=fieldOperativeLabel(style,a,{immersive:!briefing&&s.phase==='active'&&desktopHudMedia.matches&&document.body.dataset.desktopHud==='hidden',selected:s.selected===i,zoom:view.zoom,turns:s.mode==='turns'});labels[i]?.setText(nameplate).setColor(style.textColor).setAlpha(style.alpha).setScale(nameplateScale(view.zoom));const plate=nameplatePlacement(x,y,[...s.agents.filter(o=>o!==a&&o.hp>0),...s.guards.filter(g=>g.hp>0&&observed.has(g))].map(o=>({x:o.x*S,y:o.y*S})),{width:labels[i]?.displayWidth||60,height:labels[i]?.displayHeight||14,cell:S,solid:(cx,cy)=>sim.cell(cx,cy)==='#',plates});labels[i]?.setOrigin(.5,plate.originY).setPosition(x,plate.y);if(labels[i])plates.push({x,top:plate.y-plate.originY*labels[i].displayHeight,width:labels[i].displayWidth,height:labels[i].displayHeight});if(s.selected===i&&el('game').dataset.selectedNameplate!==nameplate)el('game').dataset.selectedNameplate=nameplate;if(a.overwatch){base.lineStyle(2,0xe6c578,.9);base.strokeEllipse(x,y+FEET,50,25);gfx.lineStyle(2,0xe6c578,.9);gfx.lineBetween(x-5,y-29,x+5,y-29);}if(a.waiting){base.lineStyle(2,0xf2cb76);base.strokeEllipse(x,y+FEET,50,25);gfx.lineStyle(2,0xf2cb76);gfx.lineBetween(x-4,y-28,x-4,y-21);gfx.lineBetween(x+4,y-28,x+4,y-21);}if(a.hp>0&&!a.downed)drawOperativeSelection(base,x,y,style,isSelected,ambientPulse(visualTime,reducedMotion.matches));if(s.carrier===i){gfx.fillStyle(0xf2cc70);gfx.fillRect(x+8,y-13,9,8);}if(a.hp<a.maxHp){gfx.fillStyle(0x10191f);gfx.fillRect(x-15,y+17,30,4);gfx.fillStyle(0x6bc6a4);gfx.fillRect(x-15,y+17,30*a.hp/a.maxHp,4);}if(a.exposure>0){gfx.fillStyle(0x171b20);gfx.fillRect(x-17,y-24,34,5);gfx.fillStyle(0xf3ab52);gfx.fillRect(x-17,y-24,34*a.exposure,5);}gfx=base;});
 gfx=overlay;
 renderRescueFigure(visibleRescue(sim),base,gfx);
 drawCombatFx(gfx,frameShots,S,visualTime,reducedMotion.matches,shot=>heldWeapons.muzzle((shot.hostile?s.guards:s.agents)[shot.sourceIndex]));
 for(const p of pulses){const f=Math.min(1,(visualTime-p.at)/.45);gfx.lineStyle(2,p.ok?0x8ee8cb:0xff806e,1-f);gfx.strokeCircle(p.x*S,p.y*S,7+f*23);}
 if(s.paused&&s.phase==='active'){gfx.lineStyle(3,0x6ebeb1,.5);gfx.strokeRect(2,2,W-4,H-4);}if(s.phase!=='active'){gfx.lineStyle(5,s.phase==='won'?0x70e0aa:0xdf7466);gfx.strokeRect(3,3,W-6,H-6);}
 gfx=base;
 const planned=pendingPlanWaypoint(sim);if(!briefing&&planned){overlay.lineStyle(2,0xe3c88e,.9);overlay.strokeCircle(planned.x*S,planned.y*S,10);overlay.lineBetween(planned.x*S-5,planned.y*S,planned.x*S+5,planned.y*S);overlay.lineBetween(planned.x*S,planned.y*S-5,planned.x*S,planned.y*S+5);}
 drawReach(observed);if(reachGfx?.scene)reachGfx.setVisible(!lean);drawMovePreview();
 renderFieldObject();
 if(!briefing&&!lean)drawHeard(observed);updateBarks(s,observed);partWords();
 const visible=String([...observed].filter(g=>g.hp>0).length);if(el('game').dataset.visibleGuards!==visible)el('game').dataset.visibleGuards=visible;
 const count=String(actorSprites.size);if(el('game').dataset.spriteActors!==count)el('game').dataset.spriteActors=count;
}
// Keyboard shortcuts belong to the DOM, not the Phaser frame/input queue.
// In particular, a focused HTML control must not turn Space into a mode change.
window.addEventListener('keydown',e=>{
 if(sessionLocked()||reported)return;
 // Outside the field, Escape follows the visible Back control. Native dialogs
 // retain their own cancel behavior, so a single press never skips a screen.
 if(briefing&&e.key==='Escape'){
  if(e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||document.querySelector('dialog[open],[popover]:popover-open'))return;
  if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]')||e.target?.isContentEditable)return;
  const back=selectingMission?el('hub-return-hideout'):el('mission-briefing').dataset.preparationStep==='equipment'?el('briefing-mission-return'):el('briefing-back');
  if(!back.hidden&&!back.disabled){e.preventDefault();back.click();}
  return;
 }
 if(el('loot-dialog').open||el('known-map-dialog')?.open||aimDialog.open||bodyPicker.dialog.open)return;
 if(e.target?.closest?.('#controls-help'))return;
 if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.code==='KeyZ'&&!e.target?.closest?.('input,textarea,[contenteditable="true"]')&&camera&&!briefing&&!fireMenu.open){e.preventDefault();if(!e.repeat)undoAction();return;}
 if(e.code==='KeyI'&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&camera&&!fireMenu.open&&!e.target?.closest?.('input,textarea,select,[contenteditable="true"]')&&!e.target?.isContentEditable){
  const dialog=el('operative-dossier');
  if(dialog.open){e.preventDefault();if(!e.repeat){if(dialog.dataset.panel==='inventory')dialog.close();else setDossierPanel('inventory');}return;}
  if(!briefing&&sim.state.selected>=0&&sim.state.agents[sim.state.selected]){e.preventDefault();if(!e.repeat)openDossier(sim.state.selected,'inventory');return;}
 }
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||!camera||el('operative-dossier').open||fireMenu.open||briefing)return;
 if((e.key==='ContextMenu'||e.shiftKey&&e.key==='F10')&&attackPreview){e.preventDefault();const r=el('game').getBoundingClientRect();{const g=sim.state.guards[attackPreview.index];if(!squadObservesGuard(sim,g)){clearPreview();return;}openContextMenu(g.x,g.y,Math.min(r.right,innerWidth)/2,Math.min(r.bottom,innerHeight)/2);}return;}
 const target=e.target;
 if(target?.closest?.('select,input,textarea,[contenteditable="true"],summary')||target?.isContentEditable)return;
 if(e.code==='Space'&&target?.closest?.('button'))return;
 if(e.code==='KeyM'&&!e.shiftKey&&desktopHudMedia.matches&&(target?.id==='game'||target===desktopHudToggle)){
  e.preventDefault();if(!e.repeat)toggleDesktopHud();return;
 }
 if(e.code==='KeyJ'&&!e.shiftKey&&desktopHudMedia.matches&&(target?.id==='game'||target===el('focus-operative'))){
  e.preventDefault();if(!e.repeat)focusOperatives();return;
 }
 const dirs={ArrowLeft:[-64,0],ArrowRight:[64,0],ArrowUp:[0,-64],ArrowDown:[0,64]};
 if(dirs[e.code]){e.preventDefault();applyView(cameraModel.pan(view,...dirs[e.code]));return;}
 const commands={Space:toggle,Digit1:()=>select(0),Digit2:()=>select(1),Digit3:()=>select(-1),KeyE:door,KeyF:hackTerminal,KeyT:silentTakedown,KeyV:toggleLure,KeyB:toggleSmoke,KeyK:toggleCoverMe,KeyH:hold,KeyG:go,KeyX:stop,KeyQ:append,KeyC:quiet,KeyZ:gait,KeyO:overwatch,KeyL:reloadWeapon,KeyR:reloadWeapon,KeyN:newOperation,KeyU:undoAction};
 const action=commands[e.code];if(!action)return;
 e.preventDefault();if(!e.repeat)action();
},{capture:true});
// The game plays its own Web Audio; Phaser's unused context would keep the output open.
// Nothing on the move: no order running, nobody walking, no shot, flash or
// camera in flight.
const stillField=()=>{
 if(briefing||selectingMission)return true;const s=sim.state;
 if(s.phase!=='active')return !pops.length&&!rises.count();
 return (s.paused||s.mode==='turns'&&s.turn?.stage==='player')&&!pops.length&&!rises.count()&&!lean&&!pulses.length&&!frameShots.length&&el('game').dataset.combatCameraMoving!=='true'&&!s.agents.some(a=>a.route?.length);
};
wakeOnInput(pacer);
paceGame(new Phaser.Game({input:{keyboard:false},audio:{noAudio:true},type:Phaser.AUTO,parent:'game',width:W,height:H,backgroundColor:'#182127',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{preload(){preloadEnvironmentAtlas(this,import.meta.env.BASE_URL);preloadPaintedSet(this,scenario.id,import.meta.env.BASE_URL);if(sim.state.guards.some(g=>g.dog)&&spriteBase!=='off'){this.load.spritesheet('security-dog',assetUrl(import.meta.env.BASE_URL+'art/enemies/security-dog.webp'),{frameWidth:256,frameHeight:256});this.load.spritesheet('security-dog-motion',assetUrl(import.meta.env.BASE_URL+'art/enemies/security-dog-motion.webp'),{frameWidth:DOG_CELL,frameHeight:DOG_CELL});}if(sim.state.rescue&&spriteBase!=='off'){this.load.spritesheet('rescue-walk',assetUrl(import.meta.env.BASE_URL+'art/crew/rescue-civilian-motion.webp'),{frameWidth:RESCUE_CELL,frameHeight:RESCUE_CELL});this.load.image('rescue-down',assetUrl(import.meta.env.BASE_URL+'art/crew/rescue-civilian-down.webp'));}},create(){premiumScene=this;camera=this.cameras.main;el('game').dataset.atmosphere=applyFieldAtmosphere(camera);applyView(cameraModel.fit());this.input.mouse?.disableContextMenu();const environment=bakeEnvironment(this,sim,S);lampEdges=drawLampEdges(this);lampScene=this;lampKey='';el('game').dataset.environmentRender=environment.baked?'texture':'graphics';el('game').dataset.environmentMaterials=environment.materials?'atlas-v1':'fallback';beacon=this.add.graphics().setDepth(-.5);refreshBeacon(beacon,sim,S);interior=this.add.graphics().setDepth(-.75);setLayer=addPaintedSet(this,sim,S);raisedLayer=raiseScene(this,sim,S);el('game').dataset.paintedSet=setLayer?'true':'false';refreshInterior();for(const label of scenario.rooms)this.add.text(label.x*S,label.y*S,label.text.replace(/^\d+\s*\/\s*/,''),ROOM_LABEL_STYLE).setOrigin(.5).setAlpha(ROOM_LABEL_ALPHA).setDepth(-.6);el('game').dataset.environment='static-v8';el('game').dataset.fittedFurniture=String(sim.geometry.obstacles.filter(o=>o.kind==='furniture'&&o.frame).length);el('game').dataset.thinWalls=String(sim.geometry.obstacles.filter(o=>o.kind==='partition').length);gfx=this.add.graphics();terrainFog=this.add.image(0,0,'__DEFAULT').setDepth(1.5).setVisible(false);skyGround=this.add.graphics().setDepth(-.5);skyPrints=this.add.graphics().setDepth(-.44);skyFall=this.add.graphics().setDepth(3);glow=this.add.graphics().setDepth(1.6).setBlendMode(Phaser.BlendModes.ADD);combatShadeGfx=this.add.graphics().setDepth(1.6);overlay=this.add.graphics().setDepth(4);smokeGfx=this.add.graphics().setDepth(2.5);previewLabel=this.add.text(0,0,'',{fontFamily:'monospace',fontSize:'12px',backgroundColor:'#142027',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(5).setVisible(false);reachLabel=this.add.text(0,0,'',{fontFamily:'monospace',fontSize:'11px',color:'#ffb39e',backgroundColor:'#142027d0',padding:{x:4,y:1}}).setOrigin(.5,0).setDepth(5).setVisible(false);for(const id of ['objective','exit'])objectiveLabels[id]=this.add.text(0,0,'',{fontFamily:'monospace',fontSize:'10px',backgroundColor:'#142027',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(2.9).setVisible(false);objectLabel=this.add.text(0,0,'',{fontFamily:'monospace',fontSize:'11px',color:'#d2e9e2',backgroundColor:'#142027',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(7).setVisible(false);el('game').addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!touchCandidate)clearPreview();});const unsubscribeArtMetrics=directionalArtMetrics(this).subscribe(stats=>{el('game').dataset.directionalArtStats=JSON.stringify(stats);});this.events.once('shutdown',unsubscribeArtMetrics);if(spriteBase!=='off')fieldArt=fieldArtTurn(()=>{ensureIdleArt=loadDirectionalIdle(this,import.meta.env.VITE_IDLE_SPRITE_BASE,idleSheets,[...sim.state.agents,...sim.state.guards,...(sim.state.civilians??[])]);heldWeapons.load(this);loadObstacles(this,assetUrl(import.meta.env.BASE_URL+'art/environment/obstacles-v2.webp'),()=>{obstaclesReady=true;refreshInterior();});loadFurnitureArt(this,assetUrl(import.meta.env.BASE_URL+'art/environment/furniture-variants-v1.webp'),()=>{furnitureReady=true;refreshInterior();});ensureSquadArt=loadSquadArt(this,squadSheets,sim.state.agents);ensureWalkArt=loadDirectionalWalk(this,import.meta.env.VITE_WALK_SPRITE_BASE,walkSheets,sim.state.agents);ensureAimArt=loadDirectionalAim(this,import.meta.env.VITE_AIM_SPRITE_BASE,aimSheets,sim.state.agents);});loadPremium(this,spriteBase,(sheets,done)=>{const hadProps=loadedSheets.has('props');loadedSheets=new Set(sheets);updatePortraits(this,sheets);if(!hadProps&&loadedSheets.has('props'))refreshInterior();el('game').dataset.spriteSheets=String(sheets.size);el('game').dataset.spriteState=done?(sheets.size===4?'premium':sheets.size?'partial':'fallback'):'loading';el('asset-status').textContent=done?(sheets.size===4?'Arte premium':sheets.size?'Arte parcial':'Arte básico'):'Cargando arte…';});labels=['VEGA','ECHO'].map(name=>this.add.text(0,0,name,NAMEPLATE_STYLE) .setOrigin(.5,0).setDepth(3));this.input.on('wheel',(p,_objects,_dx,dy)=>{if(!sessionLocked()&&!briefing&&dy)zoomBy(dy<0?.25:-.25,p.x,p.y);});
// Use current CSS canvas bounds for hover; Phaser's cached scale can lag a resize.
const fieldCanvas=this.game.canvas;
const isTouch=p=>p.wasTouch||p.event?.pointerType==='touch'||p.event?.type?.startsWith('touch');
const canHold=()=>!sessionLocked()&&touchPhone.matches&&!briefing&&!panMode&&!lureMode&&!smokeMode&&!touchOrders.armed&&!document.hidden&&!document.querySelector('dialog[open]')&&sim.state.phase==='active'&&(sim.state.mode!=='turns'||sim.movementWindow());
const press=createTouchPress({onHold:target=>{if(!canHold()||target.sim!==sim)return;const r=fieldCanvas.getBoundingClientRect(),world=cameraModel.world(view,target.x,target.y);if(world.x>=0&&world.y>=0&&world.x<W&&world.y<H)openContextMenu(world.x/S,world.y/S,r.left+target.x/viewportW*r.width,r.top+target.y/viewportH*r.height);}});
let pinch=null;
mobilePressActive=()=>press.active()||pinch!==null;
const cancelPress=()=>{press.cancel();pinch=null;if(drag?.touchSwipe)drag=null;};
// Native touch cancellation is not a tap. Drop the pending explicit target too.
const cancelFieldTouch=()=>{cancelPress();if(touchOrders.armed){cancelTouchOrders();sync();}};
// Returning to the game should not use an armed order or confirm an old tap.
const interruptFieldTouch=()=>{
 if(!touchPhone.matches){cancelPress();return;}
 cancelFieldTouch();clearPreview();
};
const visibilityChanged=()=>{if(document.hidden)interruptFieldTouch();else cancelPress();};
const outsidePress=e=>{if(!fieldCanvas.contains(e.target))cancelPress();};
const pinchDistance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
const multiple=e=>{
 if(e.touches.length<2)return;
 const eligible=canHold();
 cancelFieldTouch();
 if(!eligible||e.touches.length!==2)return;
 const [a,b]=e.touches;
 if(a.target!==fieldCanvas||b.target!==fieldCanvas)return;
 const rect=fieldCanvas.getBoundingClientRect();
 const center=canvasPoint(rect,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,viewportW,viewportH);
 const distance=pinchDistance(a,b);
 if(center&&distance>=16)pinch={center,distance,view,sim,viewportW,viewportH,active:false};
};
const movePinch=e=>{
 if(!pinch)return;
 if(e.touches.length!==2||!canHold()||pinch.sim!==sim||
    pinch.viewportW!==viewportW||pinch.viewportH!==viewportH){pinch=null;return;}
 const distance=pinchDistance(...e.touches);
 if(!pinch.active&&Math.abs(distance-pinch.distance)<8)return;
 pinch.active=true;
 mobileCameraMode='manual';
 applyView(cameraModel.zoom(pinch.view,pinch.view.zoom*distance/pinch.distance,pinch.center.x,pinch.center.y));
};
const endPinch=e=>{if(e.touches.length<2)pinch=null;};
const preventContext=e=>{if(touchPhone.matches)e.preventDefault();};
fieldCanvas.addEventListener('contextmenu',preventContext);fieldCanvas.addEventListener('touchcancel',cancelFieldTouch,true);
document.addEventListener('touchstart',multiple,true);fieldCanvas.addEventListener('touchmove',movePinch,{capture:true,passive:true});document.addEventListener('touchend',endPinch,true);document.addEventListener('pointerdown',outsidePress,true);document.addEventListener('visibilitychange',visibilityChanged);document.addEventListener('tactical-session-state',cancelPress);window.addEventListener('blur',interruptFieldTouch);
this.events.once('shutdown',()=>{cancelPress();fieldCanvas.removeEventListener('contextmenu',preventContext);fieldCanvas.removeEventListener('touchcancel',cancelFieldTouch,true);document.removeEventListener('touchstart',multiple,true);fieldCanvas.removeEventListener('touchmove',movePinch,true);document.removeEventListener('touchend',endPinch,true);document.removeEventListener('pointerdown',outsidePress,true);document.removeEventListener('visibilitychange',visibilityChanged);document.removeEventListener('tactical-session-state',cancelPress);window.removeEventListener('blur',interruptFieldTouch);});
fieldCanvas.addEventListener('pointermove',e=>{
 if(sessionLocked()||briefing||e.pointerType==='touch'||e.buttons||drag)return;
 const point=canvasPoint(fieldCanvas.getBoundingClientRect(),e.clientX,e.clientY,viewportW,viewportH);
 if(!point){clearPreview();return;}
 const world=cameraModel.world(view,point.x,point.y);
 hoverQueue.push({x:world.x/S,y:world.y/S,alt:e.altKey});
});
fieldCanvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!touchCandidate)clearPreview();});
this.scale.on('resize',()=>{clearPreview();drag=null;cancelTouchOrders();cancelPress();});
// FIT's cached parent size can survive a CSS-only layout change. Synchronize
// it explicitly; keep the logical game resolution and current zoom untouched.
const field=el('game');
let parentWidth=0,parentHeight=0;
const syncCanvasSize=()=>{
 const width=field.clientWidth,height=field.clientHeight;
 if(!width||!height)return;
 if(width!==parentWidth||height!==parentHeight){
  parentWidth=width;parentHeight=height;
  // Expand the camera on the long axis, not the sprite scale. Overview
  // still contains the entire map; zoomed rooms can occupy the extra space.
  const tall=touchPhone.matches&&width<height&&width<=600&&matchMedia('(orientation:portrait)').matches;
  const wide=touchPhone.matches&&matchMedia('(min-width:700px) and (max-width:1100px) and (orientation:landscape) and (min-aspect-ratio:19/10) and (max-height:600px)').matches;
  const panoramicDesktop=document.body.dataset.deployment==='deployed'&&((desktopHudMedia.matches&&document.body.dataset.desktopHud==='hidden')||matchMedia('(min-width:1350px) and (min-aspect-ratio:19/10) and (pointer:fine)').matches);
  const nextW=wide||panoramicDesktop?Math.max(W,Math.round(H*width/height)):W;
  const nextH=tall||panoramicDesktop?Math.max(H,Math.round(W*height/width)):H;
  if(nextW!==viewportW||nextH!==viewportH||panoramicDesktop!==panoramic){
   panoramic=panoramicDesktop;insets=NO_INSETS;insetsAt=-Infinity;if(openingFor!=='manual')openingFor=null;
   viewportW=nextW;viewportH=nextH;cameraModel=makeCamera(W,H,viewportW,viewportH);
   mobileRoomTransition=null;
   this.scale.setGameSize(viewportW,viewportH);
   camera.setSize(viewportW,viewportH);
   if(touchPhone.matches&&mobileCameraMode==='room'&&!briefing)roomFocus(true);
   else{clearPreview();paintView(cameraModel.bound(view));}
  }
  this.scale.setParentSize(width,height);
 }
 this.scale.updateBounds();
};
syncCanvasSize();
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(syncCanvasSize);
 observer.observe(field);
 this.events.once('shutdown',()=>observer.disconnect());
}
window.addEventListener('resize',syncCanvasSize);
this.events.once('shutdown',()=>window.removeEventListener('resize',syncCanvasSize));
this.input.on('pointermove',p=>{if(sessionLocked())return;const start=press.move(p.id,p.x,p.y);if(start&&touchPhone.matches&&isTouch(p)&&p.isDown&&!briefing&&start.sim===sim&&!touchOrders.armed){mobileCameraMode='manual';drag={id:p.id,x:start.x,y:start.y,context:false,moved:false,touchSwipe:true};}if(touchOrders.armed){touchOrders.move(p.id,p.x,p.y);return;}if(briefing||!drag||drag.id!==p.id||!p.isDown)return;if(drag.context&&!drag.moved&&Math.hypot(p.x-drag.x,p.y-drag.y)<6)return;applyView(cameraModel.pan(view,drag.x-p.x,drag.y-p.y));drag={...drag,x:p.x,y:p.y,moved:true};});
const endDrag=(p,inside)=>{if(sessionLocked())return;if(touchOrders.armed){const hit=touchOrders.finish(p.id,p.x,p.y,inside);refreshTouchOrders();lastStatus='';if(hit){const r=fieldCanvas.getBoundingClientRect(),world=cameraModel.world(view,hit.x,hit.y);if(world.x>=0&&world.y>=0&&world.x<W&&world.y<H)openContextMenu(world.x/S,world.y/S,r.left+hit.x/viewportW*r.width,r.top+hit.y/viewportH*r.height);}sync();return;}if(isTouch(p)&&drag?.id!==p.id){const tap=press.finish(p.id,p.x,p.y,inside);if(tap&&tap.sim===sim&&canHold())handleTap(tap);return;}if(drag?.id!==p.id)return;const prior=drag;drag=null;if(!inside||!prior.context||prior.moved||Math.hypot(p.x-prior.x,p.y-prior.y)>=6)return;const event=p.event;if(!Number.isFinite(event?.clientX)||!Number.isFinite(event?.clientY))return;const point=canvasPoint(fieldCanvas.getBoundingClientRect(),event.clientX,event.clientY,viewportW,viewportH);if(!point)return;const world=cameraModel.world(view,point.x,point.y),wx=world.x/S,wy=world.y/S;openContextMenu(wx,wy,event.clientX,event.clientY);};this.input.on('pointerup',p=>endDrag(p,true));this.input.on('pointerupoutside',p=>endDrag(p,false));
this.input.on('pointerdown',p=>{if(sessionLocked()||briefing)return;hoverQueue.clear();focusGame();if(touchOrders.armed){if(p.wasTouch||p.event?.pointerType==='touch'||p.event?.type==='touchstart'){touchOrders.begin(p.id,p.x,p.y);return;}cancelTouchOrders();}if(panMode||p.button===1||p.button===2){drag={id:p.id,x:p.x,y:p.y,context:!panMode&&p.button===2&&!p.wasTouch,moved:false};return;}if(touchPhone.matches&&isTouch(p)&&!lureMode&&!smokeMode){if(canHold()&&!(p.event?.touches?.length>1))press.begin({id:p.id,x:p.x,y:p.y,wasTouch:true,button:0,event:p.event,sim});return;}handleTap(p);});
function handleTap(p){if(sessionLocked())return;if(sim.state.phase!=='active'||(!p.wasTouch&&p.button>0))return;const point=!p.wasTouch&&Number.isFinite(p.event?.clientX)?canvasPoint(fieldCanvas.getBoundingClientRect(),p.event.clientX,p.event.clientY,viewportW,viewportH):{x:p.x,y:p.y};if(!point)return;const world=cameraModel.world(view,point.x,point.y);let x=world.x/S,y=world.y/S;if(x<0||y<0||x>=sim.w||y>=sim.h){clearPreview();return;}if(lureMode){const ok=sim.throwLure(lureAgent(),x,y);tone(ok?380:125);if(ok)lureMode=false;clearPreview();sync();return;}if(smokeMode){const ok=sim.throwSmoke(smokeAgent(),x,y);tone(ok?300:125);if(ok){smokeMode=false;smokeAim=null;}clearPreview();sync();return;}if(p.event?.altKey&&sim.doorAt(Math.floor(x),Math.floor(y))){clearPreview();tone(sim.interactDoor(Math.floor(x),Math.floor(y))?340:125);sync();return;}if(rescueAtPoint(sim,x,y)){const r=fieldCanvas.getBoundingClientRect();openContextMenu(x,y,p.event?.clientX??r.left+point.x*r.width/viewportW,p.event?.clientY??r.top+point.y*r.height/viewportH);return;}const actor=fieldActorTarget(sim,x,y);if(actor?.kind==='ally')select(actor.index);else if(actor?.kind==='civilian'&&sim.state.mode==='turns'){const touch=p.wasTouch||p.event?.pointerType==='touch'||p.event?.type==='touchstart',armed=touchCandidate?.civilian===actor.index,plan=updateCivilianPreview(actor.index);if(!plan?.ok){tone(125);return;}if(touch&&!armed){touchCandidate={civilian:actor.index};el('move-preview').textContent+=' · Toca de nuevo para confirmar';return;}clearPreview();tone(sim.orderCivilian(actor.index)?300:125);sync();return;}else{const enemy=actor?.kind==='enemy'?actor.index:-1;if(enemy>=0){
 if(sim.state.mode==='turns'){
  if(!previewAvailable())return;
  const touch=p.wasTouch||p.event?.pointerType==='touch'||p.event?.type==='touchstart';
  if(touch){const previous=touchCandidate,plan=updateAttackPreview(enemy);if(!plan?.ok)return;if(previous?.enemy!==enemy){touchCandidate={enemy};el('move-preview').textContent+=' · Toca de nuevo para confirmar';return;}}
 }
 clearPreview();const ok=sim.attack(enemy);pulses.push({x,y,ok,at:visualTime});tone(ok?480:125);sync();return;}let behind=()=>false;if(sim.state.mode==='turns'){
 if(!movePreviewAvailable())return;
 const touch=p.wasTouch||p.event?.pointerType==='touch'||p.event?.type==='touchstart';
 // Clicking furniture takes cover behind it instead of walking into it.
 const pointed=[x,y],cover=sim.previewCoverAt(x,y,observedGuards(sim));behind=()=>!!cover?.ok&&sim.takeCover(...pointed,observedGuards(sim));if(cover?.reason==='already'){clearPreview();if(sim.takeCover(x,y,observedGuards(sim)))tone(390);sync();return;}if(cover?.ok){x=cover.x;y=cover.y;}
 if(coverMeMode){
  const pair=sim.previewCoverMe(x,y,observedGuards(sim)),again=touchCandidate,tapped=p.wasTouch||p.event?.pointerType==='touch'||p.event?.type==='touchstart';
  if(tapped&&pair?.ok&&!(again?.pair&&Math.hypot(again.x-x,again.y-y)<=.24)){updatePreview(x,y,true);coverMePlan=pair;touchCandidate={pair:true,x,y};el('move-preview').textContent=coverMeLabel(pair,sim.state.agents)+' · Toca de nuevo para confirmar';return;}
  clearPreview();const done=sim.coverMe(x,y,observedGuards(sim));if(!done&&pair)sim.state.message=coverMeLabel(pair,sim.state.agents);pulses.push({x,y,ok:done,at:visualTime});tone(done?480:125);sync();return;
 }
 const previous=touchCandidate,plan=updatePreview(x,y,true);coverHover=cover;
 if(touch||plan?.partial){
  if(!plan?.ok){touchCandidate=null;return;}
  const stamp=[sim.state.selected,plan.available,plan.ap,!!plan.partial].join('|');
  if(!previous||previous.enemy!==undefined||previous.stamp!==stamp||Math.hypot(previous.x-x,previous.y-y)>.24){touchCandidate={x,y,stamp};const readout=el('move-preview');renderReadout(readout,readoutSegments(readout.textContent+' · '+(touch?'Toca':'Haz clic')+' de nuevo para confirmar'));return;}
  x=previous.x;y=previous.y;
 }
 clearPreview();
}
const ok=behind()||sim.order(x,y,sim.state.mode!=='turns'&&(appendMode||p.event?.shiftKey),true);if(ok&&sim.state.mode==='realtime'&&initialStandby&&sim.state.paused&&sim.selection().some(a=>a.route.length)){initialStandby=false;sim.state.paused=false;}pulses.push({x,y,ok,at:visualTime});tone(ok?390:125);sync();}}sync();},update(_,ms){const updateStarted=performance.now();if(sessionLocked()){frameClock.reset(updateStarted);publishFrameDiagnostics(frameDiagnostics.suspend());return;}visualTime+=Math.min(ms/1000,.1);pulses=pulses.filter(p=>visualTime-p.at<.45);{const fresh=[...combatFx.capture(sim.state.shots,visualTime),...blowFx.capture(sim.state.blow?[sim.state.blow]:[],visualTime)];feelSquadHits(fresh);popDamage(fresh);seeKnock(fresh);}frameClock.advance(performance.now(),dt=>{if(!briefing)sim.tick(dt);{const fresh=[...combatFx.capture(sim.state.shots,visualTime),...blowFx.capture(sim.state.blow?[sim.state.blow]:[],visualTime)];feelSquadHits(fresh);popDamage(fresh);seeKnock(fresh);}},document.hidden);if((movePreview&&!movePreviewAvailable())||(attackPreview&&!previewAvailable()))clearPreview();hoverQueue.flush(performance.now(),point=>{hoverField(point.x,point.y,point.alt);inspectFieldObject(point.x,point.y);});if(sim.state.shotCount!==lastShot){lastShot=sim.state.shotCount;shotAudio.consume(sim.state.shots,audio,effectsOn(),shot=>(shot.from.x/sim.w*2-1)*.7,effectsLevel());}// Footsteps, voices, doors and security devices come from actual state changes.
const tension=sim.state.lockdown?1:sim.state.guards.some(g=>g.hp>0&&(g.mode==='combat'||g.mode==='suspect'))?.72:sim.state.compromised?.24:0;musicAudio.update(audio,musicOn()&&!briefing&&!document.hidden,tension,musicLevel());weatherAudio.update(audio,sim.state.sky,{enabled:effectsOn()&&!briefing&&!document.hidden&&sim.state.phase==='active',covered:underRoof(),now:visualTime,volume:effectsLevel()});distantAudio.update(audio,{now:visualTime,scenario:sim.scenario,dogs:sim.state.guards.some(g=>g.dog),calm:tension===0&&sim.state.sky!=='storm',enabled:effectsOn()&&!briefing&&!document.hidden&&sim.state.phase==='active',volume:effectsLevel()});const cues=wetSteps(cueTracker.collect(sim.state),sim.state.sky,c=>skyAt.has(Math.floor(c.x)+','+Math.floor(c.y)));fieldAudio.play(cues,audio,effectsOn()&&!briefing&&!document.hidden,cue=>(cue.x/sim.w*2-1)*.75,effectsLevel());lastWarningEvent=sim.state.warningEvents;lastDoorEvent=sim.state.doorEvents;if(sim.state.events.length!==lastEvent){lastEvent=sim.state.events.length;tone(sim.state.phase==='failed'?110:sim.state.phase==='won'?800:620);}updateAngles(Math.min(ms/1000,.1));advanceMobileRoomTransition(ms);if(!stepLean())advanceDesktopCombatCamera(ms);render();placeTargetTag();turnClock(ms);sync();showReport();publishFrameDiagnostics(frameDiagnostics.sample(updateStarted,performance.now()-updateStarted,!document.hidden&&!briefing&&!selectingMission));}}}),pacer,()=>({calm:stillField(),weather:!briefing&&!!sim.state.sky&&sim.state.sky!=='clear'}));
