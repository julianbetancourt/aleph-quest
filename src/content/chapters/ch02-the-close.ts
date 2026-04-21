import type { Chapter } from '@/content/schema';
import { AssetKeys } from '@/constants/assets';

export const CH02_THE_CLOSE: Chapter = {
  id: 'ch02-the-close',
  title: 'The Close',
  months: [3, 5],
  tilemapKey: AssetKeys.Tilemap.Ch02,
  npcs: [
    { characterId: 'mia', x: 480, y: 130, dialogueTreeId: 'mia_pressure' },
    { characterId: 'rafa', x: 100, y: 160, dialogueTreeId: 'rafa_close_help' },
    { characterId: 'nora', x: 330, y: 160, dialogueTreeId: 'nora_deal_slippage' },
    { characterId: 'ana', x: 480, y: 360, dialogueTreeId: 'ana_addin_reveal' },
  ],
  interactables: [
    {
      id: 'reconciliation_station',
      x: 250,
      y: 220,
      width: 48,
      height: 24,
      dialogueTreeId: 'reconcile_the_mismatch',
      teachesTerm: null,
    },
    {
      id: 'variance_tiles',
      x: 380,
      y: 220,
      width: 32,
      height: 32,
      dialogueTreeId: 'variance_commentary_minigame',
      teachesTerm: null,
    },
    {
      id: 'close_complete_trigger',
      x: 560,
      y: 150,
      width: 16,
      height: 32,
      dialogueTreeId: 'chapter_end',
      teachesTerm: null,
    },
  ],
  dialogues: {
    mia_pressure: {
      id: 'mia_pressure',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'Three months in. Investor wants Q1 numbers by Friday — this is your first real {{term:month_end_close}}. Can you do it?',
          teaches: ['month_end_close'],
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'mia',
          text: 'I just need the {{term:actuals}} and a one-paragraph explanation of anything weird. You got this.',
          teaches: ['actuals'],
          next: null,
        },
      },
    },
    rafa_close_help: {
      id: 'rafa_close_help',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'rafa',
          text: 'Pull the AR and AP reports from QuickBooks first. Then we book {{term:accruals}} for anything earned but not cashed.',
          teaches: ['ar_ap', 'accruals'],
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'rafa',
          text: 'Reconciliation station is over there. QuickBooks says revenue was $847K. Stripe says $835K. Twelve grand unaccounted for.',
          next: null,
        },
      },
    },
    nora_deal_slippage: {
      id: 'nora_deal_slippage',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'nora',
          text: 'Deal slipped to next quarter — they will definitely sign by EOQ. Like, 90 percent. 85 percent. Let us call it 80.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'nora',
          text: 'And I issued a refund on Monday for the annual on-boarding fee — you saw that, right?',
          teaches: ['variance_analysis'],
          next: null,
        },
      },
    },
    reconcile_the_mismatch: {
      id: 'reconcile_the_mismatch',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'player',
          text: 'The reconciliation tab is open. QuickBooks column: $847K. Stripe column: $835K. Start cross-checking individual rows?',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'player',
          text: 'This is going to take an hour of copy-paste…',
          teaches: ['reconciliation'],
          next: null,
        },
      },
    },
    ana_addin_reveal: {
      id: 'ana_addin_reveal',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'ana',
          text: 'Okay, stop. Come here. I want to show you something.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'ana',
          text: 'See this spreadsheet sidebar? It is called the Aleph {{term:spreadsheet_addin}}. Watch. I type =ALEPH(revenue, Q1, stripe). The number appears.',
          teaches: ['spreadsheet_addin'],
          next: 'n3',
        },
        n3: {
          id: 'n3',
          speaker: 'ana',
          text: 'I change "stripe" to "quickbooks". The number changes. {{term:bidirectional_sync}}. Same spreadsheet. Both systems. Mismatch surfaced in seconds, not hours.',
          teaches: ['bidirectional_sync'],
          next: 'n4',
        },
        n4: {
          id: 'n4',
          speaker: 'ana',
          text: 'Your copy-paste hour just became a two-cell formula. That is the point. Now go write the variance commentary — Mia is waiting.',
          teaches: ['variance_commentary', 'fiscal_period'],
          next: null,
        },
      },
    },
    variance_commentary_minigame: {
      id: 'variance_commentary_minigame',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'player',
          text: 'Four possible explanations for the $12K delta. Two look plausible.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'player',
          text: 'Best fit: "$12K timing difference — refund issued end-of-period in Stripe, recognised in next period in QuickBooks. No real variance; pure timing." Click to confirm.',
          choices: [
            {
              id: 'confirm',
              label: 'Submit that explanation',
              next: null,
              effects: [{ kind: 'morale', delta: 1 }],
            },
            {
              id: 'overthink',
              label: 'Wait — let me re-check',
              next: null,
            },
          ],
        },
      },
    },
    chapter_end: {
      id: 'chapter_end',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'You wrote a clean commentary. "Timing, not trouble." That is exactly what the investor needs. This is why we hired you.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'mia',
          text: 'Take the afternoon. I am booking a board meeting in two months at the top of the Standard.',
          next: null,
        },
      },
    },
  },
  teaches: [
    'month_end_close',
    'actuals',
    'reconciliation',
    'variance_analysis',
    'variance_commentary',
    'accruals',
    'ar_ap',
    'fiscal_period',
    'spreadsheet_addin',
    'bidirectional_sync',
  ],
  alephConcept: { name: 'Spreadsheet Add-In · bi-directional sync', reveal: 'addin' },
  sphereLevel: 2,
  nextChapterId: null,
};
