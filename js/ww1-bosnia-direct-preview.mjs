// Standalone demonstration only: no authentication, database or saved student results.
import {showBosniaPreview} from "./ww1-bosnia-preview.mjs?v=1908polish3";
import {showCrisisPreview} from "./ww1-crisis-preview.mjs?v=1908polish3";
const root=document.getElementById("preview-root");
const exit=()=>location.assign("./index.html#teacherpreviewworlds");
function bosnia(){showBosniaPreview(root,{preview:true,onBack:morocco,onExit:exit})}
function morocco(){showCrisisPreview(root,{preview:true,onBack:bosnia,onExit:exit})}
bosnia();
