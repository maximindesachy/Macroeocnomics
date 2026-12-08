import IslmModel from './islm.js';
import OgdgModel from './ogdg.js';
import PhillipsModel from './phillips.js';
import SolowModel from './solow.js';
import WspsModel from './wsps.js';
import IsmpModel from './ismp.js';
import DetteModel from './dette.js';
import CroissanceModel from './croissance.js';
import MinskyModel from './minsky.js';
import BilanModel from './bilan.js';
import SfcModel from './sfc.js';
import RbcModel from './rbc.js';
import HankModel from './hank.js';
import DornbuschModel from './dornbusch.js';
import OlgModel from './olg.js';
import BarroGordonModel from './barroGordon.js';
import MicroFondationsModel from './microFondations.js';

import ISLMChart from '../components/ISLMChart.jsx';
import OGDGChart from '../components/OGDGChart.jsx';
import PhillipsChart from '../components/PhillipsChart.jsx';
import SolowChart from '../components/SolowChart.jsx';
import WspsChart from '../components/WspsChart.jsx';
import IsmpChart from '../components/IsmpChart.jsx';
import DetteChart from '../components/DetteChart.jsx';
import CroissanceChart from '../components/CroissanceChart.jsx';
import MinskyChart from '../components/MinskyChart.jsx';
import BilanChart from '../components/BilanChart.jsx';
import SfcChart from '../components/SfcChart.jsx';
import RbcChart from '../components/RbcChart.jsx';
import HankChart from '../components/HankChart.jsx';
import DornbuschChart from '../components/DornbuschChart.jsx';
import OlgChart from '../components/OlgChart.jsx';
import BarroGordonChart from '../components/BarroGordonChart.jsx';
import MicroChart from '../components/MicroChart.jsx';

export const MODELS = [
  // Ligne 1 — Court & moyen terme : fluctuations, emploi & inflation
  { ...IslmModel, row: 1, chart: ISLMChart },
  { ...IsmpModel, row: 1, chart: IsmpChart },
  { ...OgdgModel, row: 1, chart: OGDGChart },
  { ...WspsModel, row: 1, chart: WspsChart },
  { ...PhillipsModel, row: 1, chart: PhillipsChart },
  { ...RbcModel, row: 1, chart: RbcChart },
  { ...HankModel, row: 1, chart: HankChart },
  { ...DornbuschModel, row: 1, chart: DornbuschChart },
  // Ligne 2 — Long terme : croissance, démographie & dette
  { ...SolowModel, row: 2, chart: SolowChart },
  { ...CroissanceModel, row: 2, chart: CroissanceChart },
  { ...OlgModel, row: 2, chart: OlgChart },
  { ...DetteModel, row: 2, chart: DetteChart },
  // Ligne 3 — Macroéconomie financière & déséquilibres sectoriels
  { ...MinskyModel, row: 3, chart: MinskyChart },
  { ...BilanModel, row: 3, chart: BilanChart },
  { ...SfcModel, row: 3, chart: SfcChart },
  // Ligne 4 — Fondements microéconomiques & crédibilité
  { ...BarroGordonModel, row: 4, chart: BarroGordonChart },
  { ...MicroFondationsModel, row: 4, chart: MicroChart },
];

export const ROW_LABELS = {
  1: 'Court & moyen terme : fluctuations, emploi & inflation',
  2: 'Long terme : croissance, démographie & dette',
  3: 'Macroéconomie financière & déséquilibres sectoriels',
  4: 'Fondements microéconomiques & crédibilité',
};

export const MODEL_MAP = Object.fromEntries(MODELS.map((m) => [m.key, m]));
