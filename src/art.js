// Illustrated backdrops for the selection and briefing screens.
export const PREDEPLOYMENT_ART={selection:'art/start-bg.webp',briefing:'art/briefing-bg.webp'};
export function predeploymentArtUrl(phase){
 const file=PREDEPLOYMENT_ART[phase];
 if(!file)return null;
 const base=import.meta.env?.BASE_URL??'/';
 return base.replace(/\/?$/,'/')+file;
}
