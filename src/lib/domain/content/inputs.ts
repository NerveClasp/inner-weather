import type {
	BodyRegionId,
	ContextId,
	Energy,
	Localized,
	NeedId,
	SensationId,
	Valence
} from '../types.js';

export interface NeedItem {
	id: NeedId;
	icon: string;
	/** Question form, answered by tapping the tile. */
	label: Localized;
	/** What to do about it — shown before any emotion tool. */
	fix: Localized;
}

/**
 * Basic-needs check. Many autistic people report weak hunger/thirst/fatigue signals,
 * and an unmet need can feel exactly like anxiety or irritability.
 */
export const NEEDS: NeedItem[] = [
	{
		id: 'food',
		icon: '🍞',
		label: { en: 'Haven’t eaten in a while', uk: 'Давно без їжі' },
		fix: {
			en: 'Eat something small and easy now — a banana, bread, nuts. Even if you don’t feel hungry.',
			uk: 'Зʼїж щось маленьке й просте — банан, хліб, горіхи. Навіть якщо голоду не відчуваєш.'
		}
	},
	{
		id: 'water',
		icon: '💧',
		label: { en: 'Haven’t had water', uk: 'Давно без води' },
		fix: { en: 'Drink a glass of water, slowly.', uk: 'Випий склянку води, повільно.' }
	},
	{
		id: 'sleep',
		icon: '🛏️',
		label: { en: 'Slept badly or very tired', uk: 'Поганий сон / сильна втома' },
		fix: {
			en: 'Your battery is low. Lower expectations for today; lie down for 15 minutes if you can.',
			uk: 'Батарея низька. Знизь очікування на сьогодні; полеж 15 хвилин, якщо можеш.'
		}
	},
	{
		id: 'toilet',
		icon: '🚻',
		label: { en: 'Might need the toilet', uk: 'Можливо, треба в туалет' },
		fix: {
			en: 'Go now — it’s a real source of background tension.',
			uk: 'Сходи зараз — це справжнє джерело фонової напруги.'
		}
	},
	{
		id: 'temperature',
		icon: '🌡️',
		label: { en: 'Too hot or too cold', uk: 'Занадто жарко чи холодно' },
		fix: {
			en: 'Change one thing: a layer on or off, a window, a blanket.',
			uk: 'Зміни одну річ: одяг, вікно, ковдра.'
		}
	},
	{
		id: 'pain',
		icon: '🩹',
		label: { en: 'Something hurts / feeling ill', uk: 'Щось болить / нездужаю' },
		fix: {
			en: 'Pain eats capacity. Treat it the way you usually do, and count it as a valid reason to do less.',
			uk: 'Біль зʼїдає ресурс. Подбай про нього як зазвичай — і зарахуй як поважну причину робити менше.'
		}
	},
	{
		id: 'sensory',
		icon: '🔊',
		label: { en: 'Too loud / bright / scratchy here', uk: 'Тут гучно / яскраво / щось муляє' },
		fix: {
			en: 'Remove one input: headphones, dimmer light, softer clothes, another room.',
			uk: 'Прибери одне подразнення: навушники, тьмяніше світло, мʼякший одяг, інша кімната.'
		}
	},
	{
		id: 'social',
		icon: '🫂',
		label: { en: 'Too much people — or too alone', uk: 'Забагато людей — або забагато самотності' },
		fix: {
			en: 'If people-tired: take alone time, no explanation needed. If alone too long: one tiny contact.',
			uk: 'Якщо втома від людей — час наодинці, без пояснень. Якщо давно на самоті — один маленький контакт.'
		}
	}
];

export const ENERGY_LABELS: Record<Energy, { label: Localized; hint: Localized; icon: string }> = {
	low: {
		icon: '🔋',
		label: { en: 'Low', uk: 'Низька' },
		hint: { en: 'heavy, slow, flat', uk: 'важко, повільно, пласко' }
	},
	mid: {
		icon: '〰️',
		label: { en: 'Medium', uk: 'Середня' },
		hint: { en: 'about usual', uk: 'приблизно як завжди' }
	},
	high: {
		icon: '⚡',
		label: { en: 'High', uk: 'Висока' },
		hint: { en: 'wired, buzzing, can’t sit still', uk: 'на взводі, гуде, не сидиться' }
	}
};

export const VALENCE_LABELS: Record<Valence, { label: Localized; icon: string }> = {
	unpleasant: { icon: '🌧️', label: { en: 'Unpleasant', uk: 'Неприємно' } },
	neutral: { icon: '◻️', label: { en: 'Neutral', uk: 'Нейтрально' } },
	pleasant: { icon: '🌤️', label: { en: 'Pleasant', uk: 'Приємно' } },
	mixed: { icon: '🌗', label: { en: 'Mixed', uk: 'Змішано' } }
};

export const BODY_REGIONS: { id: BodyRegionId; label: Localized }[] = [
	{ id: 'head', label: { en: 'Head', uk: 'Голова' } },
	{ id: 'eyesEars', label: { en: 'Eyes / ears', uk: 'Очі / вуха' } },
	{ id: 'faceJaw', label: { en: 'Face / jaw', uk: 'Обличчя / щелепа' } },
	{ id: 'throat', label: { en: 'Throat', uk: 'Горло' } },
	{ id: 'shouldersNeck', label: { en: 'Shoulders / neck', uk: 'Плечі / шия' } },
	{ id: 'chest', label: { en: 'Chest', uk: 'Груди' } },
	{ id: 'stomach', label: { en: 'Stomach', uk: 'Живіт' } },
	{ id: 'back', label: { en: 'Back', uk: 'Спина' } },
	{ id: 'armsHands', label: { en: 'Arms / hands', uk: 'Руки / кисті' } },
	{ id: 'legsFeet', label: { en: 'Legs / feet', uk: 'Ноги / стопи' } },
	{ id: 'wholeBody', label: { en: 'Whole body', uk: 'Усе тіло' } }
];

export const SENSATIONS: { id: SensationId; icon: string; label: Localized }[] = [
	{ id: 'tense', icon: '🪢', label: { en: 'Tight / tense', uk: 'Стиснуто / напружено' } },
	{ id: 'heavy', icon: '🪨', label: { en: 'Heavy', uk: 'Важко' } },
	{ id: 'hot', icon: '🔥', label: { en: 'Hot / flushed', uk: 'Гаряче / жар' } },
	{ id: 'cold', icon: '🧊', label: { en: 'Cold', uk: 'Холодно' } },
	{ id: 'restless', icon: '🐜', label: { en: 'Buzzing / fidgety', uk: 'Гуде / не сидиться' } },
	{ id: 'shaky', icon: '〰️', label: { en: 'Shaky', uk: 'Тремтить' } },
	{ id: 'racing', icon: '💓', label: { en: 'Heart racing', uk: 'Серце калатає' } },
	{ id: 'lump', icon: '⚫', label: { en: 'Lump / pressure', uk: 'Грудка / тиск' } },
	{ id: 'hollow', icon: '🕳️', label: { en: 'Empty / hollow', uk: 'Порожньо' } },
	{ id: 'nauseous', icon: '🤢', label: { en: 'Queasy', uk: 'Нудить' } },
	{ id: 'numb', icon: '🌫️', label: { en: 'Numb / foggy', uk: 'Заніміло / туман' } },
	{ id: 'tearful', icon: '💧', label: { en: 'Close to tears', uk: 'На межі сліз' } },
	{ id: 'warm', icon: '☀️', label: { en: 'Pleasantly warm', uk: 'Приємне тепло' } },
	{ id: 'light', icon: '🪶', label: { en: 'Light / open', uk: 'Легко / вільно' } }
];

export const CONTEXTS: { id: ContextId; label: Localized }[] = [
	{ id: 'conflict', label: { en: 'Argument / conflict', uk: 'Сварка / конфлікт' } },
	{
		id: 'rejected',
		label: { en: 'Ignored, criticised, left out', uk: 'Проігнорували, покритикували, виключили' }
	},
	{
		id: 'unfair',
		label: { en: 'Something unfair / broken promise', uk: 'Щось несправедливе / порушена обіцянка' }
	},
	{ id: 'mistake', label: { en: 'I made a mistake', uk: 'Моя помилка' } },
	{ id: 'plansChanged', label: { en: 'Plans changed suddenly', uk: 'Раптово змінились плани' } },
	{ id: 'waiting', label: { en: 'Waiting for something', uk: 'Чекаю на щось' } },
	{ id: 'demands', label: { en: 'Too much to do', uk: 'Забагато справ' } },
	{
		id: 'socialLong',
		label: { en: 'Long time with people / masking', uk: 'Довго серед людей / маскування' }
	},
	{
		id: 'sensoryEnv',
		label: { en: 'Noisy, bright, crowded place', uk: 'Гучне, яскраве, людне місце' }
	},
	{
		id: 'loss',
		label: { en: 'Loss, bad news, missing someone', uk: 'Втрата, погані новини, сумую за кимось' }
	},
	{ id: 'alone', label: { en: 'Alone a lot lately', uk: 'Останнім часом багато самотності' } },
	{ id: 'bored', label: { en: 'Nothing interesting to do', uk: 'Нема нічого цікавого' } },
	{ id: 'goodNews', label: { en: 'Something good happened', uk: 'Сталося щось хороше' } },
	{
		id: 'recharged',
		label: { en: 'Rested / did something I love', uk: 'Був відпочинок / улюблена справа' }
	},
	{ id: 'nothing', label: { en: 'Nothing I can name', uk: 'Нічого конкретного' } }
];
