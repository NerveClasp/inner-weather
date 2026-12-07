import type { EmotionId, EmotionProfile } from '../types.js';

/**
 * Emotion profiles used by the guesser.
 *
 * Match weights are a heuristic, loosely informed by:
 * - circumplex (valence × arousal) models of affect (Russell; Barrett);
 * - self-reported bodily maps of emotion (Nummenmaa et al., PNAS 2014 / 2018);
 * - autistic first-person descriptions of overload, shutdown and rejection pain.
 * They produce *suggestions to check*, never a verdict.
 */
export const EMOTIONS: Record<EmotionId, EmotionProfile> = {
	anxiety: {
		id: 'anxiety',
		tone: 'amber',
		name: { en: 'Anxiety / worry', uk: 'Тривога / хвилювання' },
		summary: {
			en: 'Your system is scanning for a threat that may or may not be there.',
			uk: 'Система шукає загрозу, якої може й не бути.'
		},
		body: {
			en: 'Tight chest, “butterflies” or knot in the stomach, fast heart, restless legs, racing thoughts.',
			uk: 'Стиснуті груди, «метелики» чи вузол у животі, швидке серце, неспокійні ноги, думки біжать.'
		},
		purpose: {
			en: 'Prepares you to deal with something uncertain. Useful in small doses; exhausting when stuck on.',
			uk: 'Готує до чогось невизначеного. Корисна в малих дозах; виснажує, коли «залипає».'
		},
		nerd: {
			en: 'Threat-detection daemon polling at 100% CPU. No confirmed incident.',
			uk: 'Демон виявлення загроз опитує на 100% CPU. Підтвердженого інциденту нема.'
		},
		match: {
			energy: { high: 3, mid: 1.5 },
			valence: { unpleasant: 2, mixed: 1, pleasant: -3 },
			regions: { chest: 2, stomach: 2, throat: 1, shouldersNeck: 1, legsFeet: 0.5, head: 0.5 },
			sensations: { tense: 1.5, racing: 2, restless: 1.5, nauseous: 1, shaky: 1, lump: 1 },
			contexts: {
				waiting: 2.5,
				plansChanged: 2,
				demands: 1.5,
				mistake: 1,
				conflict: 1,
				rejected: 1
			}
		}
	},
	panic: {
		id: 'panic',
		tone: 'amber',
		name: { en: 'Panic', uk: 'Паніка' },
		summary: {
			en: 'An alarm surge: the body acts as if there is danger right now.',
			uk: 'Сплеск тривоги: тіло поводиться так, ніби небезпека — прямо зараз.'
		},
		body: {
			en: 'Pounding heart, short breath, shaking, hot or cold waves, dizziness, “I need to get out”.',
			uk: 'Серце гупає, не вистачає повітря, тремтіння, хвилі жару чи холоду, запаморочення, «треба втекти».'
		},
		purpose: {
			en: 'An emergency response firing at the wrong time. It peaks and passes, usually within minutes.',
			uk: 'Аварійна реакція спрацювала не вчасно. Вона досягає піку й минає — зазвичай за кілька хвилин.'
		},
		nerd: {
			en: 'Hardware interrupt storm. Fans at max. It will settle — this state can’t run for long.',
			uk: 'Шторм апаратних переривань. Вентилятори на максимум. Це вщухне — такий режим довго не триває.'
		},
		match: {
			energy: { high: 4 },
			valence: { unpleasant: 2, pleasant: -4, neutral: -1 },
			regions: { chest: 2, throat: 1.5, wholeBody: 1.5, head: 1 },
			sensations: { racing: 3, shaky: 2, hot: 1, cold: 1, lump: 1, nauseous: 0.5 },
			contexts: { sensoryEnv: 1, conflict: 0.5, nothing: 0.5 }
		}
	},
	anger: {
		id: 'anger',
		tone: 'rose',
		name: { en: 'Anger / frustration', uk: 'Гнів / фрустрація' },
		summary: {
			en: 'Something crossed a line or blocked you.',
			uk: 'Щось перетнуло межу або заблокувало тебе.'
		},
		body: {
			en: 'Clenched jaw or fists, heat in face and chest, tight shoulders, urge to hit, push or slam.',
			uk: 'Стиснута щелепа чи кулаки, жар в обличчі й грудях, напружені плечі, бажання вдарити, штовхнути, грюкнути.'
		},
		purpose: {
			en: 'Energy to protect a boundary or fix an injustice. The feeling is valid; acting on it can wait.',
			uk: 'Енергія, щоб захистити межу чи виправити несправедливість. Почуття справжнє; діяти можна пізніше.'
		},
		nerd: {
			en: 'Boundary violation detected. Kinetic energy buffered — discharge safely before replying.',
			uk: 'Виявлено порушення меж. Кінетична енергія в буфері — безпечно розряди перед відповіддю.'
		},
		match: {
			energy: { high: 3, mid: 1 },
			valence: { unpleasant: 2, pleasant: -3 },
			regions: { faceJaw: 2.5, armsHands: 2, shouldersNeck: 1.5, chest: 1, head: 1 },
			sensations: { hot: 2.5, tense: 2, restless: 1, shaky: 0.5 },
			contexts: { unfair: 3, conflict: 2, plansChanged: 1.5, demands: 1, rejected: 0.5 }
		}
	},
	overload: {
		id: 'overload',
		tone: 'yellow',
		name: { en: 'Overload / overwhelm', uk: 'Перевантаження' },
		summary: {
			en: 'Too much input — sound, light, people, tasks — for the capacity you have right now.',
			uk: 'Забагато вхідного — звуків, світла, людей, справ — для ресурсу, який є зараз.'
		},
		body: {
			en: 'Everything is too loud or bright, shoulders up to the ears, buzzing head, irritability, urge to escape. Can lead to a meltdown.',
			uk: 'Усе надто гучне чи яскраве, плечі біля вух, голова гуде, дратівливість, хочеться втекти. Може перейти в мелтдаун.'
		},
		purpose: {
			en: 'A full buffer, not a character flaw. The fix is less input, not more effort.',
			uk: 'Переповнений буфер, а не вада характеру. Рішення — менше вхідного, а не більше зусиль.'
		},
		nerd: {
			en: 'Input buffer overflow. Dropping packets. Reduce traffic before anything else.',
			uk: 'Переповнення вхідного буфера. Пакети губляться. Спершу зменш трафік.'
		},
		match: {
			energy: { high: 3, mid: 1 },
			valence: { unpleasant: 2, mixed: 0.5, pleasant: -3 },
			regions: { eyesEars: 3, head: 2, shouldersNeck: 1.5, wholeBody: 1 },
			sensations: { restless: 1.5, tense: 1.5, hot: 0.5, shaky: 0.5 },
			contexts: { sensoryEnv: 3.5, socialLong: 2.5, demands: 2, plansChanged: 1 }
		}
	},
	hurt: {
		id: 'hurt',
		tone: 'violet',
		name: { en: 'Hurt / rejected', uk: 'Біль / відкинутість' },
		summary: {
			en: 'A sharp sting from being ignored, criticised or left out — real or perceived.',
			uk: 'Гострий укол від ігнорування, критики чи виключення — реального чи уявного.'
		},
		body: {
			en: 'Sudden drop in the chest or stomach, lump in throat, heat in face, replaying what was said. For many ADHD/autistic people this is intense (often called RSD).',
			uk: 'Раптове «провалювання» в грудях чи животі, грудка в горлі, жар в обличчі, прокручування сказаного. Для багатьох людей з СДУГ/аутизмом це дуже інтенсивно (часто кажуть RSD).'
		},
		purpose: {
			en: 'Belonging matters to humans. The pain is real; the conclusion “they hate me” is usually not.',
			uk: 'Приналежність важлива для людей. Біль справжній; висновок «мене ненавидять» — зазвичай ні.'
		},
		nerd: {
			en: 'Social packet loss interpreted as a full disconnect. Verify before rebuilding the routing table.',
			uk: 'Втрату соціальних пакетів сприйнято як повний розрив. Перевір, перш ніж перебудовувати таблицю маршрутів.'
		},
		match: {
			energy: { high: 1.5, mid: 1.5, low: 0.5 },
			valence: { unpleasant: 2, pleasant: -3 },
			regions: { chest: 2, stomach: 1.5, throat: 2, faceJaw: 1 },
			sensations: { lump: 2, hollow: 1.5, hot: 1, tearful: 1.5, racing: 0.5 },
			contexts: { rejected: 4, conflict: 1.5, mistake: 1 }
		}
	},
	shame: {
		id: 'shame',
		tone: 'violet',
		name: { en: 'Shame / guilt', uk: 'Сором / провина' },
		summary: {
			en: 'A sense that you did something wrong — or that you are wrong.',
			uk: 'Відчуття, що зроблено щось не так — або що з тобою самим «щось не так».'
		},
		body: {
			en: 'Hot face, wanting to hide or shrink, sinking stomach, avoiding eyes, heavy chest.',
			uk: 'Гаряче обличчя, хочеться сховатися чи зменшитися, щось обривається в животі, уникання погляду, важкість у грудях.'
		},
		purpose: {
			en: 'Guilt says “I did a bad thing” and can guide repair. Shame says “I am bad” and is rarely accurate.',
			uk: 'Провина каже: «вчинок був поганий» — і підказує, як виправити. Сором каже: «зі мною щось не так» — і рідко має рацію.'
		},
		nerd: {
			en: 'Exception raised in someone else’s module; stack trace points at you. Check the actual owner.',
			uk: 'Виняток у чужому модулі, а стек-трейс вказує на тебе. Перевір справжнього власника.'
		},
		match: {
			energy: { low: 1.5, mid: 1.5 },
			valence: { unpleasant: 2, pleasant: -3 },
			regions: { faceJaw: 2, stomach: 2, chest: 1 },
			sensations: { hot: 2, hollow: 1.5, heavy: 1, nauseous: 1 },
			contexts: { mistake: 3.5, rejected: 1.5, conflict: 1 }
		}
	},
	sadness: {
		id: 'sadness',
		tone: 'sky',
		name: { en: 'Sadness / grief', uk: 'Смуток / горе' },
		summary: {
			en: 'Something mattered and is lost, missing or not as hoped.',
			uk: 'Щось було важливим — і втрачене, відсутнє чи не таке, як хотілося.'
		},
		body: {
			en: 'Heavy chest and limbs, lump in the throat, stinging eyes, low energy, wanting to curl up.',
			uk: 'Важкі груди й кінцівки, грудка в горлі, печуть очі, мало сил, хочеться згорнутися клубочком.'
		},
		purpose: {
			en: 'Slows you down to process loss and signals that you need comfort.',
			uk: 'Сповільнює, щоб пережити втрату, і сигналізує, що потрібна підтримка.'
		},
		nerd: {
			en: 'Low-power mode while a large file is being processed. Don’t kill the process; let it finish.',
			uk: 'Режим енергозбереження, поки обробляється великий файл. Не вбивай процес — дай завершитися.'
		},
		match: {
			energy: { low: 3, mid: 0.5 },
			valence: { unpleasant: 2, mixed: 1, pleasant: -3 },
			regions: { chest: 2, throat: 2, eyesEars: 1, armsHands: 0.5, legsFeet: 0.5 },
			sensations: { heavy: 2, lump: 1.5, tearful: 3, hollow: 1 },
			contexts: { loss: 4, rejected: 1, plansChanged: 0.5, alone: 1 }
		}
	},
	loneliness: {
		id: 'loneliness',
		tone: 'sky',
		name: { en: 'Loneliness', uk: 'Самотність' },
		summary: {
			en: 'A gap between the connection you have and the connection you need.',
			uk: 'Розрив між звʼязком, який є, і звʼязком, який потрібен.'
		},
		body: {
			en: 'Hollow or empty chest, heaviness, scrolling without purpose, flat mood.',
			uk: 'Порожнеча в грудях, важкість, безцільне гортання стрічки, приглушений настрій.'
		},
		purpose: {
			en: 'Like hunger, but for connection. Small, low-pressure contact counts.',
			uk: 'Як голод, тільки за спілкуванням. Маленький контакт без тиску теж рахується.'
		},
		nerd: {
			en: 'Heartbeat packets not received from peers for a while. Ping one trusted node.',
			uk: 'Давно нема heartbeat-пакетів від пірів. Пінгани один довірений вузол.'
		},
		match: {
			energy: { low: 2.5, mid: 1 },
			valence: { unpleasant: 2, mixed: 0.5, pleasant: -3 },
			regions: { chest: 2, stomach: 0.5, wholeBody: 0.5 },
			sensations: { hollow: 3, heavy: 1.5 },
			contexts: { alone: 4, rejected: 1, loss: 1 }
		}
	},
	exhaustion: {
		id: 'exhaustion',
		tone: 'slate',
		name: { en: 'Exhaustion / burnout', uk: 'Виснаження / вигорання' },
		summary: {
			en: 'Your energy account is overdrawn — from effort, masking, stress or illness.',
			uk: 'Енергетичний рахунок у мінусі — через зусилля, маскування, стрес чи хворобу.'
		},
		body: {
			en: 'Heavy limbs, foggy head, can’t start anything, small tasks feel huge, everything seems grey “forever”.',
			uk: 'Важкі кінцівки, туман у голові, неможливо почати, дрібні справи здаються величезними, усе здається сірим «назавжди».'
		},
		purpose: {
			en: 'A request for rest, not a verdict about your future. “It will always be like this” is a symptom of low battery.',
			uk: 'Запит на відпочинок, а не вирок майбутньому. «Так буде завжди» — симптом низького заряду.'
		},
		nerd: {
			en: 'Battery at 3%. Throttling everything. Known issue: UI reports “permanent” — it isn’t.',
			uk: 'Заряд 3%. Усе тротлиться. Відомий баг: інтерфейс каже «назавжди» — це не так.'
		},
		match: {
			energy: { low: 4 },
			valence: { unpleasant: 1.5, neutral: 1, mixed: 0.5, pleasant: -2 },
			regions: { wholeBody: 2, head: 1.5, legsFeet: 1, armsHands: 1 },
			sensations: { heavy: 3, numb: 1.5 },
			contexts: { demands: 2.5, socialLong: 2.5, waiting: 1, nothing: 0.5 }
		}
	},
	shutdown: {
		id: 'shutdown',
		tone: 'slate',
		name: { en: 'Shutdown / frozen', uk: 'Шатдаун / заціпеніння' },
		summary: {
			en: 'The inward version of a meltdown: the system goes quiet to protect itself.',
			uk: 'Внутрішня версія мелтдауну: система затихає, щоб себе захистити.'
		},
		body: {
			en: 'Numb, far away, hard to speak or move, can’t think, as if everything is behind glass.',
			uk: 'Заніміння, ніби здалеку, важко говорити чи рухатися, думки не йдуть, усе ніби за склом.'
		},
		purpose: {
			en: 'Protection after too much. It needs safety and fewer demands, not pushing.',
			uk: 'Захист після «забагато». Потрібні безпека й менше вимог, а не тиск.'
		},
		nerd: {
			en: 'Safe mode. Non-essential services halted. Do not force-restart.',
			uk: 'Безпечний режим. Неосновні служби зупинено. Не перезавантажувати примусово.'
		},
		match: {
			energy: { low: 3.5 },
			valence: { unpleasant: 1, neutral: 1.5, pleasant: -2 },
			regions: { wholeBody: 2.5, head: 1 },
			sensations: { numb: 4, heavy: 1.5, hollow: 1, cold: 0.5 },
			contexts: { sensoryEnv: 1.5, socialLong: 2, conflict: 1, nothing: 0.5 }
		}
	},
	restless: {
		id: 'restless',
		tone: 'lime',
		name: { en: 'Restless / understimulated', uk: 'Неспокій / недостимуляція' },
		summary: {
			en: 'Your brain wants input or interest and isn’t getting it.',
			uk: 'Мозок хоче стимулу чи цікавості — і не отримує.'
		},
		body: {
			en: 'Fidgety, itchy-feeling, can’t settle, jumping between things, mildly irritable.',
			uk: 'Крутишся на місці, свербить усередині, не можеш всидіти, перескакуєш між справами, легке роздратування.'
		},
		purpose: {
			en: 'A need for stimulation — common with ADHD. Feed it on purpose instead of with doomscrolling.',
			uk: 'Потреба в стимуляції — часто при СДУГ. Нагодуй її свідомо, а не думскролінгом.'
		},
		nerd: {
			en: 'CPU idle but scheduler hungry. Feed it a small interesting job.',
			uk: 'Процесор простоює, а планувальник голодний. Дай йому маленьку цікаву задачу.'
		},
		match: {
			energy: { mid: 2, high: 2 },
			valence: { unpleasant: 1, neutral: 1, mixed: 1, pleasant: -1 },
			regions: { legsFeet: 2, armsHands: 2, wholeBody: 1 },
			sensations: { restless: 3 },
			contexts: { bored: 4, waiting: 1.5 }
		}
	},
	disgust: {
		id: 'disgust',
		tone: 'lime',
		name: { en: 'Disgust / aversion', uk: 'Відраза / неприйняття' },
		summary: {
			en: 'Something feels wrong, gross or unacceptable — a texture, smell, action or person.',
			uk: 'Щось здається неправильним, гидким чи неприйнятним — текстура, запах, вчинок чи людина.'
		},
		body: {
			en: 'Queasy stomach, tight throat, face scrunching, pulling away.',
			uk: 'Нудить, стиснуте горло, обличчя кривиться, хочеться відсторонитися.'
		},
		purpose: {
			en: 'Keeps you away from what’s harmful to you — including values-level “no”.',
			uk: 'Тримає подалі від шкідливого — зокрема й на рівні цінностей: «ні».'
		},
		nerd: {
			en: 'Input failed validation. Rejecting payload.',
			uk: 'Вхідні дані не пройшли валідацію. Payload відхилено.'
		},
		match: {
			energy: { mid: 2, high: 1 },
			valence: { unpleasant: 2, pleasant: -3 },
			regions: { stomach: 2, throat: 2, faceJaw: 1.5 },
			sensations: { nauseous: 3.5, tense: 0.5 },
			contexts: { unfair: 1.5, sensoryEnv: 1.5 }
		}
	},
	calm: {
		id: 'calm',
		tone: 'emerald',
		name: { en: 'Calm / content', uk: 'Спокій / задоволення' },
		summary: {
			en: 'Things feel okay. Nothing needs fixing right now.',
			uk: 'Усе гаразд. Зараз нічого не треба лагодити.'
		},
		body: {
			en: 'Soft shoulders, slow breathing, warm and settled, comfortable in your body.',
			uk: 'Мʼякі плечі, повільне дихання, тепло й спокійно, комфортно в тілі.'
		},
		purpose: {
			en: 'Worth noticing and logging — it helps you remember that good states exist too.',
			uk: 'Варто помітити й записати — це допомагає памʼятати, що хороші стани теж бувають.'
		},
		nerd: {
			en: 'All systems nominal. Snapshot this config.',
			uk: 'Усі системи в нормі. Збережи знімок цієї конфігурації.'
		},
		match: {
			energy: { low: 2, mid: 2 },
			valence: { pleasant: 3, neutral: 1.5, unpleasant: -3 },
			regions: { wholeBody: 1, chest: 0.5 },
			sensations: { warm: 2.5, light: 2.5, heavy: 0.5 },
			contexts: { recharged: 3.5, goodNews: 1 }
		}
	},
	joy: {
		id: 'joy',
		tone: 'emerald',
		name: { en: 'Joy / excitement', uk: 'Радість / піднесення' },
		summary: {
			en: 'Something is good, fun or interesting.',
			uk: 'Щось хороше, весело чи цікаво.'
		},
		body: {
			en: 'Warmth across the chest and whole body, lightness, energy, wanting to move, stim or share.',
			uk: 'Тепло в грудях і в усьому тілі, легкість, енергія, хочеться рухатися, стімити чи поділитися.'
		},
		purpose: {
			en: 'Marks what’s good for you. High-energy joy can still be tiring — that’s normal.',
			uk: 'Позначає те, що тобі на користь. Активна радість теж може втомлювати — це нормально.'
		},
		nerd: {
			en: 'Reward signal received. Log the trigger so you can reproduce it.',
			uk: 'Отримано сигнал винагороди. Залогуй тригер, щоб відтворити.'
		},
		match: {
			energy: { high: 3, mid: 1.5 },
			valence: { pleasant: 3.5, mixed: 0.5, unpleasant: -4 },
			regions: { chest: 1.5, wholeBody: 2, faceJaw: 0.5 },
			sensations: { warm: 2.5, light: 2.5, restless: 0.5 },
			contexts: { goodNews: 4, recharged: 1 }
		}
	}
};
