/* All demo logos (demo-logos/mark.ts describes them). An example app imports only the logos that it shows. */
import { acme } from "./demo-logos/acme.js";
import { aster } from "./demo-logos/aster.js";
import { backoffice } from "./demo-logos/backoffice.js";
import { bevel } from "./demo-logos/bevel.js";
import { bramblecart } from "./demo-logos/bramblecart.js";
import { cinder } from "./demo-logos/cinder.js";
import { cinderplum } from "./demo-logos/cinderplum.js";
import { cloudbox } from "./demo-logos/cloudbox.js";
import { commons } from "./demo-logos/commons.js";
import { copperlune } from "./demo-logos/copperlune.js";
import { docsSite } from "./demo-logos/docs-site.js";
import { driftdeck } from "./demo-logos/driftdeck.js";
import { fathom } from "./demo-logos/fathom.js";
import { fernbracket } from "./demo-logos/fernbracket.js";
import { harbourHouse } from "./demo-logos/harbour-house.js";
import { hearthfile } from "./demo-logos/hearthfile.js";
import { huddle } from "./demo-logos/huddle.js";
import { inkwhistle } from "./demo-logos/inkwhistle.js";
import { kiteAndAnchor } from "./demo-logos/kite-and-anchor.js";
import { lanternquay } from "./demo-logos/lanternquay.js";
import { lemonwave } from "./demo-logos/lemonwave.js";
import { library } from "./demo-logos/library.js";
import { loom } from "./demo-logos/loom.js";
import { marblefinch } from "./demo-logos/marblefinch.js";
import { metrics } from "./demo-logos/metrics.js";
import { mossgate } from "./demo-logos/mossgate.js";
import { noonpetal } from "./demo-logos/noonpetal.js";
import { north } from "./demo-logos/north.js";
import { northfield } from "./demo-logos/northfield.js";
import { orbitNine } from "./demo-logos/orbit-nine.js";
import { pages } from "./demo-logos/pages.js";
import { paylark } from "./demo-logos/paylark.js";
import { postbox } from "./demo-logos/postbox.js";
import { quillmarrow } from "./demo-logos/quillmarrow.js";
import { riverbend } from "./demo-logos/riverbend.js";
import { storefront } from "./demo-logos/storefront.js";
import { studio } from "./demo-logos/studio.js";
import { tallpine } from "./demo-logos/tallpine.js";
import { tallyway } from "./demo-logos/tallyway.js";
import { taskwave } from "./demo-logos/taskwave.js";
import { thimbleoak } from "./demo-logos/thimbleoak.js";
import { tidewhistle } from "./demo-logos/tidewhistle.js";
import { tilewick } from "./demo-logos/tilewick.js";
import { workbench } from "./demo-logos/workbench.js";

export { demoLogo } from "./demo-logos/mark.js";

export const DEMO_LOGOS = {
  acme,
  aster,
  backoffice,
  bevel,
  bramblecart,
  cinder,
  cinderplum,
  cloudbox,
  commons,
  copperlune,
  "docs-site": docsSite,
  driftdeck,
  fathom,
  fernbracket,
  "harbour-house": harbourHouse,
  hearthfile,
  huddle,
  inkwhistle,
  "kite-and-anchor": kiteAndAnchor,
  lanternquay,
  lemonwave,
  library,
  loom,
  marblefinch,
  metrics,
  mossgate,
  noonpetal,
  north,
  northfield,
  "orbit-nine": orbitNine,
  pages,
  paylark,
  postbox,
  quillmarrow,
  riverbend,
  storefront,
  studio,
  tallpine,
  tallyway,
  taskwave,
  thimbleoak,
  tidewhistle,
  tilewick,
  workbench,
};
export type DemoLogo = keyof typeof DEMO_LOGOS;
