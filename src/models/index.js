import IslmModel from './islm.js';
import OgdgModel from './ogdg.js';
import PhillipsModel from './phillips.js';
import SolowModel from './solow.js';
import WspsModel from './wsps.js';
import IsmpModel from './ismp.js';
import DetteModel from './dette.js';
import CroissanceModel from './croissance.js';

import ISLMChart from '../components/ISLMChart.jsx';
import OGDGChart from '../components/OGDGChart.jsx';
import PhillipsChart from '../components/PhillipsChart.jsx';
import SolowChart from '../components/SolowChart.jsx';
import WspsChart from '../components/WspsChart.jsx';
import IsmpChart from '../components/IsmpChart.jsx';
import DetteChart from '../components/DetteChart.jsx';
import CroissanceChart from '../components/CroissanceChart.jsx';

export const MODELS = [
  { ...IslmModel, row: 1, chart: ISLMChart },
  { ...OgdgModel, row: 1, chart: OGDGChart },
  { ...PhillipsModel, row: 1, chart: PhillipsChart },
  { ...SolowModel, row: 1, chart: SolowChart },
  { ...WspsModel, row: 2, chart: WspsChart },
  { ...IsmpModel, row: 2, chart: IsmpChart },
  { ...DetteModel, row: 2, chart: DetteChart },
  { ...CroissanceModel, row: 2, chart: CroissanceChart },
];

export const ROW_LABELS = {
  1: 'Équilibres & fluctuations',
  2: 'Structurels : travail, monnaie, dette, croissance',
};

export const MODEL_MAP = Object.fromEntries(MODELS.map((m) => [m.key, m]));
