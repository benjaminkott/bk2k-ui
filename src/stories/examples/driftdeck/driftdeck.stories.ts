import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { Driftdeck } from "./app.js";

const meta = {
  title: "Examples/Driftdeck",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `An app that does not exist: it controls a camera on a tripod. The user sets the camera up, takes the picture and
checks it against a reference. It shows the elements for a device together: \`bk-input-dial\`, \`bk-button-value\`,
\`bk-button-shutter\`, \`bk-scale\`, \`bk-instruction\`, \`bk-image-focus\` and \`bk-chart-levels\`.

- The picture is as large as it can be. The tools are in a row under it, never on it.
- The values, the dial, the shutter button and the last shot keep their places. On a phone all of them fit on the screen without scrolling.
- Each camera answers a moment later: a value on its way has a dotted line, and the camera refuses an aperture below f/3.5. The link sign keeps the brightness.
- The exposure comes from the last shot. After a new setting it is out of date, and its pointer is hollow.
- "Ready" in the header has the cameras and their states.
- "Video" makes the shutter button a record button. "Timer" counts down on the button and large on the picture.
- "Library" has the sessions and all pictures. A click on a picture opens it in Develop, and the arrow leads back to the same place. Two selected pictures go beside each other (\`bk-image-strip\`, \`bk-image-editor\`, \`bk-image-compare\`).
- A preset is a copy of values: a later change of it changes no picture. "Paste settings" gives the chosen parts to several pictures, with one Undo.
- "Export" opens the formats of a picture (\`bk-image-crops\`), and the menu of the colour profile the corners of a colour card (\`bk-image-areas\`).
- The app is dark in both themes, in greys without a hue: the eye judges the light of each picture against the same ground.
- The look is a few knobs on the root of the example (\`src/stories/examples/driftdeck/bk.css\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The settings, one dial for the pressed one, the light and the exposure. Turn the dial: the picture follows. Space takes the picture. */
export const Shoot: Story = { render: () => new Driftdeck().root };
/** One instruction at a time, until the camera is at its place. The demo tripod moves by itself. */
export const SetUp: Story = { name: "Set up", render: () => new Driftdeck({ step: "setup" }).root };
/** The shot beside the reference, what is wrong, and the button that corrects it. */
export const Check: Story = { render: () => new Driftdeck({ step: "check", light: -4 }).root };
/** Two cameras: "All" shows both, each with its own shutter button. The large one takes a picture with all that are "In shot". The ring, and the name in the panel, show whose settings the dial changes. */
export const TwoCameras: Story = { name: "Two cameras", render: () => new Driftdeck({ cameras: ["main", "phone"] }).root };
export const ThreeCameras: Story = { name: "Three cameras", render: () => new Driftdeck({ cameras: ["main", "side", "phone"] }).root };
/** Only a phone in use: it has a zoom and no aperture. */
export const OnlyAPhone: Story = { name: "Only a phone", render: () => new Driftdeck({ cameras: ["phone"] }).root };
/** The camera refused f/2.8: the value says so, and the old one stays. Turn the dial: a value on its way has a dotted line until the camera has it. */
export const ValueRefused: Story = { name: "Value refused", render: () => new Driftdeck({ note: "refused" }).root };
/** The camera finds no focus and takes no picture. The user decides above the shutter button. Move the frame down: there it finds one. */
export const NoFocus: Story = { name: "No focus", render: () => new Driftdeck({ note: "focus" }).root };
/** The camera restarted with other settings. */
export const OtherSettings: Story = { name: "Other settings", render: () => new Driftdeck({ note: "settings" }).root };
/** No camera in use: the cameras are in the place of the live picture. */
export const NoCameraInUse: Story = { name: "No camera in use", render: () => new Driftdeck({ cameras: [] }).root };
/** The app cannot find the camera: the view says what the user can do. */
export const NoCamera: Story = { name: "No camera", render: () => new Driftdeck({ camera: "unplugged" }).root };
/** The camera sleeps. */
export const Asleep: Story = { render: () => new Driftdeck({ camera: "asleep" }).root };
/** The sessions, and a contact sheet with what the check says and the picks. P picks and X rejects the selected pictures. */
export const Library: Story = { render: () => new Driftdeck({ page: "library" }).root };
/** A video, which has no tools: its data, and the decision under it. The arrow keys go through the session. */
export const LibraryPicture: Story = { name: "Library, one picture", render: () => new Driftdeck({ page: "library", mode: "view" }).root };
/** Two pictures with one zoom, and under them what differs. The best one stays, and the arrow keys change the candidate. */
export const LibraryCompare: Story = { name: "Library, compare", render: () => new Driftdeck({ page: "library", mode: "compare" }).root };
/** A picture of the library, opened: the preset, the colour profile and the background over the sliders, the crop, and the export. Each picture has its own history. */
export const Develop: Story = { render: () => new Driftdeck({ page: "develop" }).root };
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => new Driftdeck().root };
export const Phone: Story = { parameters: { stage: "phone" }, render: () => new Driftdeck().root };
/** Three cameras on a phone: one row for each, with its own shutter button. */
export const PhoneThreeCameras: Story = { name: "Phone, three cameras", parameters: { stage: "phone" }, render: () => new Driftdeck({ cameras: ["main", "side", "phone"] }).root };
/** No focus on a phone: the shutter button stays in its place. */
export const PhoneNoFocus: Story = { name: "Phone, no focus", parameters: { stage: "phone" }, render: () => new Driftdeck({ note: "focus" }).root };
/** The set-up on a phone. */
export const PhoneSetUp: Story = { name: "Phone, set up", parameters: { stage: "phone" }, render: () => new Driftdeck({ step: "setup" }).root };
/** The check on a phone. */
export const PhoneCheck: Story = { name: "Phone, check", parameters: { stage: "phone" }, render: () => new Driftdeck({ step: "check", light: -4 }).root };
/** The library on a phone: three pictures beside each other, the sessions in a drawer. A long press or "Select" starts a selection. */
export const PhoneLibrary: Story = { name: "Phone, library", parameters: { stage: "phone" }, render: () => new Driftdeck({ page: "library" }).root };
/** A video on a phone: the decision is under the thumb. */
export const PhonePicture: Story = { name: "Phone, one picture", parameters: { stage: "phone" }, render: () => new Driftdeck({ page: "library", mode: "view" }).root };
/** Two pictures on a phone, one above the other. */
export const PhoneCompare: Story = { name: "Phone, compare", parameters: { stage: "phone" }, render: () => new Driftdeck({ page: "library", mode: "compare" }).root };
/** The sliders on a phone: one at a time, under the picture. */
export const PhoneDevelop: Story = { name: "Phone, develop", parameters: { stage: "phone" }, render: () => new Driftdeck({ page: "develop" }).root };
