import type { SensorItem, EmotionProfile, SensorId, EmotionId } from '../types.js';

export const SENSORS: SensorItem[] = [
	{
		id: 'jaw',
		label: 'Щелепа / Шия / Кулаки',
		physicalSigns: 'Зуби стиснуті, напруга в шиї, стискаються кулаки',
		targetEmotion: 'rage',
		icon: '⚡'
	},
	{
		id: 'chest',
		label: 'Грудка / Подих / Горло',
		physicalSigns: 'Спазм у грудях, поверхневе дихання, грудка в горлі',
		targetEmotion: 'rsd',
		icon: '🫀'
	},
	{
		id: 'stomach',
		label: 'Шлунок / Живіт',
		physicalSigns: 'Вузол у шлунку, нудота, відчуття провалу або порожнечі',
		targetEmotion: 'shame',
		icon: '🌀'
	},
	{
		id: 'shoulders',
		label: 'Плечі / Очі / Сенсорика',
		physicalSigns: 'Плечі підняті до вух, ріже очі від світла, дратує кожен звук',
		targetEmotion: 'overload',
		icon: '🛑'
	},
	{
		id: 'brainFog',
		label: 'Туман / Параліч дії',
		physicalSigns: 'Ватні кінцівки, неможливість зрушити з місця, білий шум',
		targetEmotion: 'burnout',
		icon: '💤'
	}
];

export const EMOTION_PROFILES: Record<EmotionId, EmotionProfile> = {
	rage: {
		id: 'rage',
		title: 'Прихована лють / Фрустрація',
		systemCode: 'ERR_BOUNDARY_VIOLATION [0x501]',
		description:
			'Порушення твоїх кордонів, зірвані домовленості, чиясь безвідповідальність або навʼязаний параліч планів.',
		color: {
			border: 'border-rose-900/60',
			bg: 'bg-rose-950/30',
			text: 'text-rose-300',
			badge: 'bg-rose-950/70 text-rose-300 border-rose-800/80'
		},
		action: {
			title: 'Фізична розрядка контуру',
			command: 'DISCHARGE_KINETIC',
			steps: [
				'Сильно зітисни кулаки на 5 секунд і різко розтисни (повтори 5 разів).',
				'Зроби повільну розтяжку щелепи: опусти нижню щелепу вниз без болю на 10 сек.',
				'Викинь кінетичний імпульс: побий подушку, розірви картон або зроби 15 швидких присідань.'
			]
		}
	},
	rsd: {
		id: 'rsd',
		title: 'Спалах RSD / Страх відкидання',
		systemCode: 'ERR_RSD_CASCADE [0x502]',
		description:
			'Аварійний викид адреналіну через відчуття ігнору, загрози відторгнення чи конфлікту. Твоя нервова система в алярмі — ти не зламаний.',
		color: {
			border: 'border-amber-900/60',
			bg: 'bg-amber-950/30',
			text: 'text-amber-300',
			badge: 'bg-amber-950/70 text-amber-300 border-amber-800/80'
		},
		action: {
			title: 'Соматичне заземлення (Anti-RSD)',
			command: 'SOMATIC_GROUNDING_478',
			steps: [
				'Постав обидві стопи щільно на підлогу, відчуй твердість поверхні.',
				'Ввімкни дихання 4-7-8 (4с вдих, 7с пауза, 8с плавний видих).',
				'Накинь на плечі важку ковдру чи куртку.',
				'Проговори подумки або вголос: «Це просто спалах RSD. Мій мозок зловив фантомну загрозу, прямо зараз я в безпеці».'
			]
		}
	},
	shame: {
		id: 'shame',
		title: 'Навʼязана провина / Сором',
		systemCode: 'ERR_INDUCED_GUILT_PAYLOAD [0x503]',
		description:
			'Інтроєктоване самопокарання. Хтось скинув на твій сервер відповідальність за власні емоційні збої чи маніпуляції.',
		color: {
			border: 'border-violet-900/60',
			bg: 'bg-violet-950/30',
			text: 'text-violet-300',
			badge: 'bg-violet-950/70 text-violet-300 border-violet-800/80'
		},
		action: {
			title: 'Логічний фаєрвол провини',
			command: 'FIREWALL_ISOLATE_RESPONSIBILITY',
			steps: [
				'Розділи контури: Де МОЯ зона відповідальності (мої прямі зобовʼязання й дії)?',
				'Де ЧУЖА зона: чужі образи, інвалідація, мовчанка чи рішення інших дорослих людей?',
				'Скасуй самопокарання: чужі очікування не прописані у твоєму системному контракті.'
			]
		}
	},
	overload: {
		id: 'overload',
		title: 'Сенсорний Overload',
		systemCode: 'ERR_SENSOR_SATURATION [0x504]',
		description:
			'Буфер сенсорного сприйняття переповнений. Звуки, світло, запахи або безперервний контекст забили шину даних.',
		color: {
			border: 'border-yellow-900/60',
			bg: 'bg-yellow-950/30',
			text: 'text-yellow-300',
			badge: 'bg-yellow-950/70 text-yellow-300 border-yellow-800/80'
		},
		action: {
			title: 'Аварійне знеструмлення сенсорики',
			command: 'ENABLE_AIRGAP_MODE',
			steps: [
				'Одягни навушники з активним шумопоглинанням (ANC) або беруші прямо зараз.',
				'Затемни кімнату, вимкни верхнє світло або надінь темні окуляри/капюшон.',
				'Вимкни всі сповіщення на телефоні та відклади екрани мінімум на 45–60 хвилин.'
			]
		}
	},
	burnout: {
		id: 'burnout',
		title: 'Waiting Mode / Вигорання (Known Bug)',
		systemCode: 'ERR_INTERRUPT_WAIT_DEADLOCK [0x505]',
		description:
			'Процесор заблокований у режимі очікування події, або батарея розряджена до 2%. Мозок вважає, що "так сіро буде завжди" — це системний баг сприйняття.',
		color: {
			border: 'border-cyan-900/60',
			bg: 'bg-cyan-950/30',
			text: 'text-cyan-300',
			badge: 'bg-cyan-950/70 text-cyan-300 border-cyan-800/80'
		},
		action: {
			title: 'kill -9 для фонових процесів',
			command: 'KILL_BACKGROUND_DAEMONS',
			steps: [
				'Офіційно дай собі дозвіл лежати й нічого не робити прямо зараз без самоїдства.',
				'Закрий у голові всі фонові очікування: ніяких задач до завершення паузи.',
				'Зафіксуй статус: «Це протокол Known Bug. Тимчасовий брак енергії, а не крах особистості. Системі потрібна підзарядка».'
			]
		}
	}
};

export const CONTEXT_TAGS: string[] = [
	'Побут / Невизначеність / Хаос',
	'Зміна планів / Режим очікування',
	'Сімʼя / Інвалідація / Тиск',
	'Стосунки / Румінація / Конфлікт',
	'Робота / Синдром самозванця',
	'Сенсорний шум / Втома / Недосип'
];

export function resolveEmotionFromSensors(selectedSensors: SensorId[]): EmotionId {
	if (selectedSensors.length === 0) {
		return 'burnout';
	}

	// Priority heuristics based on neurodivergent somatic dominance:
	// 1. Shoulders/eyes sensor overload -> overload
	if (selectedSensors.includes('shoulders')) {
		return 'overload';
	}
	// 2. Chest spasm / air hunger -> rsd
	if (selectedSensors.includes('chest')) {
		return 'rsd';
	}
	// 3. Clenched jaw / rage -> rage
	if (selectedSensors.includes('jaw')) {
		return 'rage';
	}
	// 4. Stomach hollow / shame -> shame
	if (selectedSensors.includes('stomach')) {
		return 'shame';
	}
	// 5. Brain fog / paralysis -> burnout
	return 'burnout';
}
