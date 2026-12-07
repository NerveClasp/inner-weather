import type { Tool, ToolId } from '../types.js';

/**
 * Regulation tools. Notes on evidence:
 * - cyclicSigh: cyclic sighing improved mood more than mindfulness in a 1-month RCT
 *   (Balban et al., Cell Reports Medicine 2023). Prefer it over long breath holds (e.g. 4-7-8),
 *   which can cause air hunger mid-panic.
 * - Breath/body-focused practices can unsettle some autistic people, so every body-focused tool
 *   is flagged and outward (exteroceptive) alternatives always exist.
 * - coldWater: "temperature" skill from DBT's TIPP (dive reflex slows heart rate).
 * - reduceInput / rest / deepPressure: what autistic adults most often report helping
 *   recovery from overload, meltdown and shutdown.
 * - nameIt: affect labelling ("putting feelings into words").
 */
export const TOOLS: Record<ToolId, Tool> = {
	cyclicSigh: {
		id: 'cyclicSigh',
		widget: 'breathing',
		bodyFocus: true,
		title: { en: 'Cyclic sighing', uk: 'Циклічне зітхання' },
		why: {
			en: 'A long exhale is the fastest built-in brake for a racing heart. Two inhales, one long exhale.',
			uk: 'Довгий видих — найшвидше вбудоване гальмо для серця, що калатає. Два вдихи, один довгий видих.'
		},
		steps: [
			{ en: 'Breathe in through the nose.', uk: 'Вдихни носом.' },
			{
				en: 'Take a second, shorter sip of air on top of it.',
				uk: 'Зверху — ще один коротший «ковток» повітря.'
			},
			{
				en: 'Let it all out slowly through the mouth, longer than the inhales.',
				uk: 'Повільно видихни все ротом — довше, ніж вдихи.'
			},
			{
				en: 'Repeat for 1–3 minutes. If it makes things worse, stop — try grounding instead.',
				uk: 'Повторюй 1–3 хвилини. Якщо стає гірше — зупинись і спробуй заземлення.'
			}
		],
		fits: {
			emotions: { anxiety: 3, panic: 3, anger: 2, hurt: 2, overload: 1 },
			quadrants: { highUnpleasant: 2 }
		}
	},
	grounding54321: {
		id: 'grounding54321',
		widget: 'grounding',
		bodyFocus: false,
		title: { en: '5-4-3-2-1 senses', uk: '5-4-3-2-1 відчуття' },
		why: {
			en: 'Moves attention outward, away from alarming body signals and spiralling thoughts.',
			uk: 'Переводить увагу назовні — від тривожних сигналів тіла й думок по колу.'
		},
		steps: [
			{ en: 'Name 5 things you can see.', uk: 'Назви 5 речей, які бачиш.' },
			{ en: '4 things you can touch.', uk: '4 речі, яких можеш торкнутися.' },
			{ en: '3 things you can hear.', uk: '3 звуки, які чуєш.' },
			{ en: '2 things you can smell.', uk: '2 запахи.' },
			{ en: '1 thing you can taste.', uk: '1 смак.' }
		],
		fits: {
			emotions: { panic: 3, anxiety: 3, hurt: 1, shutdown: 1 },
			quadrants: { highUnpleasant: 2 }
		}
	},
	coldWater: {
		id: 'coldWater',
		bodyFocus: false,
		title: { en: 'Cold water', uk: 'Холодна вода' },
		why: {
			en: 'Cold on the face triggers the dive reflex, which slows the heart within seconds.',
			uk: 'Холод на обличчі запускає «рефлекс пірнальника» — серце сповільнюється за секунди.'
		},
		steps: [
			{
				en: 'Splash cold water on your face, or hold something cold (ice pack, cold can) to cheeks and eyes.',
				uk: 'Умийся холодною водою або прикладай щось холодне (лід, холодну банку) до щік і очей.'
			},
			{
				en: 'Hold for 15–30 seconds, breathing out slowly.',
				uk: 'Потримай 15–30 секунд, повільно видихаючи.'
			},
			{ en: 'Repeat if needed.', uk: 'Повтори, якщо треба.' }
		],
		caution: {
			en: 'Skip this if you have a heart condition or an eating disorder.',
			uk: 'Не роби цього, якщо маєш проблеми із серцем або розлад харчової поведінки.'
		},
		fits: {
			emotions: { panic: 3, anger: 2.5, anxiety: 2, overload: 1 },
			quadrants: { highUnpleasant: 2 }
		}
	},
	reduceInput: {
		id: 'reduceInput',
		bodyFocus: false,
		title: { en: 'Cut the input', uk: 'Прибери подразники' },
		why: {
			en: 'When the buffer is full, the only real fix is less coming in.',
			uk: 'Коли буфер повний, єдине справжнє рішення — щоб надходило менше.'
		},
		steps: [
			{ en: 'Headphones or earplugs on.', uk: 'Навушники чи беруші.' },
			{
				en: 'Dim the light, or hood / sunglasses / eyes closed.',
				uk: 'Приглуши світло, або капюшон / темні окуляри / заплющ очі.'
			},
			{
				en: 'Silence notifications. Leave the room if you can.',
				uk: 'Вимкни сповіщення. Вийди з кімнати, якщо можеш.'
			},
			{
				en: 'No talking needed. Stay there as long as it takes.',
				uk: 'Говорити не обовʼязково. Будь там, скільки потрібно.'
			}
		],
		fits: {
			emotions: { overload: 4, shutdown: 2.5, panic: 1.5, anger: 1, exhaustion: 1 },
			quadrants: { highUnpleasant: 1 }
		}
	},
	deepPressure: {
		id: 'deepPressure',
		bodyFocus: false,
		title: { en: 'Heavy pressure', uk: 'Глибокий тиск' },
		why: {
			en: 'Firm, even pressure is calming for many autistic nervous systems.',
			uk: 'Щільний рівномірний тиск заспокоює багатьох аутичних людей.'
		},
		steps: [
			{
				en: 'Weighted blanket, a heavy coat, or wrap tightly in a blanket.',
				uk: 'Обважена ковдра, важка куртка або щільно загорнися в ковдру.'
			},
			{
				en: 'Or: hug yourself firmly, press palms together, lie under cushions.',
				uk: 'Або: міцно обійми себе, стисни долоні, ляж під подушки.'
			}
		],
		durationSec: 300,
		widget: 'timer',
		fits: {
			emotions: { overload: 2.5, anxiety: 2, hurt: 2, sadness: 1.5, shutdown: 1.5 },
			quadrants: { highUnpleasant: 1, lowUnpleasant: 1 }
		}
	},
	shakeOut: {
		id: 'shakeOut',
		bodyFocus: false,
		title: { en: 'Burn it off', uk: 'Розряди енергію' },
		why: {
			en: 'Anger and anxiety are mobilisation energy. Using it up tells the body the “fight” is done.',
			uk: 'Гнів і тривога — це енергія мобілізації. Витрать її — і тіло зрозуміє, що «бій» закінчено.'
		},
		steps: [
			{
				en: '1–2 minutes of anything intense: fast squats, stairs, shaking hands and arms hard, punching a pillow.',
				uk: '1–2 хвилини чогось інтенсивного: швидкі присідання, сходи, сильно потруси руками, побий подушку.'
			},
			{
				en: 'Then stop and let the breath settle by itself.',
				uk: 'Потім зупинись — дихання вирівняється саме.'
			}
		],
		durationSec: 90,
		widget: 'timer',
		fits: {
			emotions: { anger: 3.5, anxiety: 2, restless: 2.5 },
			quadrants: { highUnpleasant: 1.5 }
		}
	},
	wallPush: {
		id: 'wallPush',
		bodyFocus: false,
		title: { en: 'Push the wall', uk: 'Штовхни стіну' },
		why: {
			en: 'Hard muscle effort then release discharges tension without hurting anything.',
			uk: 'Сильне зусилля мʼязів і розслаблення розряджають напругу, нічого не ламаючи.'
		},
		steps: [
			{
				en: 'Push against a wall as hard as you can for 10 seconds.',
				uk: 'Штовхай стіну з усієї сили 10 секунд.'
			},
			{ en: 'Let go completely. Shake your hands out.', uk: 'Повністю відпусти. Потруси кистями.' },
			{
				en: 'Repeat 3–5 times. Clenching fists works too.',
				uk: 'Повтори 3–5 разів. Можна й стискати кулаки.'
			}
		],
		fits: {
			emotions: { anger: 3, anxiety: 1.5, overload: 1 },
			quadrants: { highUnpleasant: 1 }
		}
	},
	stim: {
		id: 'stim',
		bodyFocus: false,
		title: { en: 'Stim freely', uk: 'Стім без обмежень' },
		why: {
			en: 'Stimming is self-regulation. You’re allowed to do it, openly.',
			uk: 'Стімінг — це саморегуляція. Тобі можна, відкрито.'
		},
		steps: [
			{
				en: 'Rock, flap, hum, tap, fidget, spin, pace — whatever your body reaches for.',
				uk: 'Гойдайся, махай руками, мугикай, стукай, крути щось, ходи — що хочеться тілу.'
			},
			{
				en: 'Find a spot where nobody will comment, if that helps.',
				uk: 'Знайди місце, де ніхто не коментуватиме, якщо так легше.'
			}
		],
		fits: {
			emotions: { overload: 2, anxiety: 2, restless: 2.5, joy: 2 },
			quadrants: { highUnpleasant: 1, highPleasant: 1 }
		}
	},
	nameIt: {
		id: 'nameIt',
		bodyFocus: false,
		title: { en: 'Name it', uk: 'Назви це' },
		why: {
			en: 'Putting a feeling into words — even a rough guess — tends to turn its volume down.',
			uk: 'Назвати почуття словами — навіть приблизно — зазвичай робить його тихішим.'
		},
		steps: [
			{
				en: 'Say quietly or in your head: “I notice ___. It’s a feeling, it will pass.”',
				uk: 'Скажи тихо або подумки: «Я помічаю ___. Це почуття, воно мине».'
			},
			{
				en: '“I don’t know what this is, but it’s uncomfortable” counts too.',
				uk: '«Не знаю, що це, але мені некомфортно» — теж підходить.'
			}
		],
		fits: {
			emotions: { anxiety: 1.5, anger: 1.5, hurt: 1.5, shame: 1.5, sadness: 1.5, disgust: 1 },
			quadrants: { highUnpleasant: 1, lowUnpleasant: 1 }
		}
	},
	mineNotMine: {
		id: 'mineNotMine',
		bodyFocus: false,
		title: { en: 'Mine / not mine', uk: 'Моє / не моє' },
		why: {
			en: 'Shame often takes responsibility for things that belong to other people.',
			uk: 'Сором часто бере на себе відповідальність за те, що належить іншим.'
		},
		steps: [
			{
				en: 'Mine: what did I actually do or agree to? Is there one small repair step?',
				uk: 'Моє: які мої дії чи обіцянки тут були насправді? Чи є один маленький крок, щоб виправити?'
			},
			{
				en: 'Not mine: other people’s moods, reactions, choices and expectations.',
				uk: 'Не моє: чужі настрої, реакції, рішення й очікування.'
			},
			{
				en: 'Put down what isn’t yours. Mistakes make you human, not bad.',
				uk: 'Поклади те, що не твоє. Помилки роблять тебе людиною, а не поганою людиною.'
			}
		],
		fits: {
			emotions: { shame: 4, hurt: 2 },
			quadrants: {}
		}
	},
	factCheck: {
		id: 'factCheck',
		bodyFocus: false,
		title: { en: 'Facts vs. story', uk: 'Факти чи історія' },
		why: {
			en: 'Rejection pain jumps to the worst explanation. Separating facts from interpretation shrinks it.',
			uk: 'Біль відкинутості одразу обирає найгірше пояснення. Відділити факти від тлумачень — і він меншає.'
		},
		steps: [
			{
				en: 'Fact: what exactly happened? (“No reply for 3 hours.”)',
				uk: 'Факт: що саме сталося? («Нема відповіді 3 години».)'
			},
			{
				en: 'Story: what my brain concluded. (“They’re angry with me.”)',
				uk: 'Історія: що вирішив мозок. («На мене злі».)'
			},
			{
				en: 'Two other possible explanations. (“Busy.” “Phone died.”)',
				uk: 'Ще два можливі пояснення. («Зайняті». «Сів телефон».)'
			},
			{
				en: 'Don’t reply or decide anything for an hour.',
				uk: 'Годину нічого не відповідай і не вирішуй.'
			}
		],
		fits: {
			emotions: { hurt: 3.5, anxiety: 1.5, shame: 1 },
			quadrants: {}
		}
	},
	worryParking: {
		id: 'worryParking',
		bodyFocus: false,
		title: { en: 'Park the worry', uk: 'Запаркуй тривогу' },
		why: {
			en: 'A worry that has a time slot stops demanding attention right now.',
			uk: 'Тривога, яка має свій час, перестає вимагати уваги просто зараз.'
		},
		steps: [
			{
				en: 'Write the worry down (paper, notes app — anywhere).',
				uk: 'Запиши тривогу (папір, нотатки — будь-де).'
			},
			{
				en: 'Pick a time later today to think about it for 10 minutes.',
				uk: 'Обери час пізніше сьогодні, щоб подумати про це 10 хвилин.'
			},
			{
				en: 'If you’re waiting on something: set an alarm for when to check, then do one small unrelated thing.',
				uk: 'Якщо на щось чекаєш: постав будильник, коли перевірити, і зроби одну маленьку сторонню справу.'
			}
		],
		fits: {
			emotions: { anxiety: 3, restless: 1 },
			quadrants: {}
		}
	},
	rideTheWave: {
		id: 'rideTheWave',
		bodyFocus: true,
		title: { en: 'Ride the wave', uk: 'Перечекай хвилю' },
		why: {
			en: 'Emotions rise, peak and fall. Fighting them often makes them last longer.',
			uk: 'Емоції наростають, досягають піку й спадають. Боротьба з ними часто їх затягує.'
		},
		steps: [
			{ en: 'Sit or lie somewhere safe.', uk: 'Сядь чи ляж у безпечному місці.' },
			{
				en: 'Let the feeling be there without fixing it. Rate it 1–10 every minute.',
				uk: 'Дозволь почуттю бути, не виправляючи. Щохвилини оцінюй його від 1 до 10.'
			},
			{
				en: 'Notice the number change. It will.',
				uk: 'Поміть, як число змінюється. Воно зміниться.'
			}
		],
		durationSec: 300,
		widget: 'timer',
		fits: {
			emotions: { sadness: 2.5, panic: 1.5, anxiety: 1.5, hurt: 1.5 },
			quadrants: { lowUnpleasant: 1 }
		}
	},
	rest: {
		id: 'rest',
		bodyFocus: false,
		title: { en: 'Permission to rest', uk: 'Дозвіл відпочити' },
		why: {
			en: 'Low battery isn’t laziness. Rest without guilt is the repair.',
			uk: 'Низький заряд — не лінь. Відпочинок без провини — це і є ремонт.'
		},
		steps: [
			{
				en: 'Lie down somewhere comfortable and dim.',
				uk: 'Ляж десь зручно й без яскравого світла.'
			},
			{
				en: 'Cancel or postpone one thing today, if you can.',
				uk: 'Скасуй чи перенеси одну справу на сьогодні, якщо можеш.'
			},
			{
				en: 'You don’t have to earn this. Nothing is required of you right now.',
				uk: 'Це не треба заслуговувати. Зараз від тебе нічого не вимагається.'
			}
		],
		fits: {
			emotions: { exhaustion: 4, shutdown: 3.5, sadness: 1.5, overload: 1.5 },
			quadrants: { lowUnpleasant: 2 }
		}
	},
	warmDrink: {
		id: 'warmDrink',
		bodyFocus: false,
		title: { en: 'Something warm', uk: 'Щось тепле' },
		why: {
			en: 'Warmth and a small snack are simple, physical comfort — and often a missed need.',
			uk: 'Тепло й невеликий перекус — проста фізична розрада, і часто — пропущена потреба.'
		},
		steps: [
			{ en: 'Make tea, cocoa or warm water.', uk: 'Зроби чай, какао чи теплу воду.' },
			{
				en: 'Hold the mug with both hands. Add a small snack.',
				uk: 'Тримай чашку обома руками. Додай невеликий перекус.'
			}
		],
		fits: {
			emotions: { sadness: 2.5, exhaustion: 2, loneliness: 1.5, anxiety: 1, calm: 1 },
			quadrants: { lowUnpleasant: 1.5 }
		}
	},
	comfortMedia: {
		id: 'comfortMedia',
		bodyFocus: false,
		title: { en: 'Comfort rewatch', uk: 'Знайоме й затишне' },
		why: {
			en: 'Familiar things need zero prediction effort, which is restful for an autistic brain.',
			uk: 'Знайоме не потребує зусиль на передбачення — і це відпочинок для аутичного мозку.'
		},
		steps: [
			{
				en: 'Put on a show, game, song or book you already know by heart.',
				uk: 'Увімкни серіал, гру, пісню чи книжку, яку знаєш напамʼять.'
			},
			{ en: 'Add a soft blanket or a comfort object.', uk: 'Додай мʼяку ковдру чи улюблену річ.' }
		],
		fits: {
			emotions: { sadness: 2.5, exhaustion: 2.5, loneliness: 2, shutdown: 1, calm: 1 },
			quadrants: { lowUnpleasant: 1.5, lowPleasant: 1 }
		}
	},
	lowEffortContact: {
		id: 'lowEffortContact',
		bodyFocus: false,
		title: { en: 'Tiny contact', uk: 'Маленький контакт' },
		why: {
			en: 'Connection doesn’t have to mean a conversation. Parallel presence counts.',
			uk: 'Звʼязок не обовʼязково означає розмову. Просто бути поруч — теж рахується.'
		},
		steps: [
			{
				en: 'Send one meme, photo or emoji to a safe person. No reply needed.',
				uk: 'Надішли один мем, фото чи емодзі безпечній людині. Відповідь не потрібна.'
			},
			{
				en: 'Or: sit in a café, library, online co-working stream, pet an animal.',
				uk: 'Або: посидь у кавʼярні, бібліотеці, онлайн-коворкінгу, погладь тварину.'
			}
		],
		fits: {
			emotions: { loneliness: 4, sadness: 1.5, hurt: 1, joy: 1 },
			quadrants: {}
		}
	},
	changeRoom: {
		id: 'changeRoom',
		bodyFocus: false,
		title: { en: 'Change the scene', uk: 'Зміни обстановку' },
		why: {
			en: 'A new place resets attention. A short walk combines movement and fresh input.',
			uk: 'Нове місце перезапускає увагу. Коротка прогулянка — це і рух, і свіжі враження.'
		},
		steps: [
			{
				en: 'Go to another room, step outside, or walk around the block.',
				uk: 'Перейди в іншу кімнату, вийди надвір або пройдися навколо будинку.'
			},
			{ en: 'Look at things far away for a bit.', uk: 'Трохи подивись на щось далеко.' }
		],
		durationSec: 600,
		widget: 'timer',
		fits: {
			emotions: { restless: 2.5, anger: 2, sadness: 1.5, anxiety: 1.5, loneliness: 1 },
			quadrants: { highUnpleasant: 1, lowUnpleasant: 1 }
		}
	},
	dopamineSnack: {
		id: 'dopamineSnack',
		bodyFocus: false,
		title: { en: 'Interest snack', uk: 'Порція цікавого' },
		why: {
			en: 'An understimulated brain needs input. Give it something chosen, small and finite.',
			uk: 'Недостимульованому мозку потрібен стимул. Дай йому щось обране, маленьке й скінченне.'
		},
		steps: [
			{
				en: 'Pick one: music you love loud, a puzzle, a 10-minute bit of a special interest, a fidget, something crunchy or sour.',
				uk: 'Обери одне: улюблена музика голосно, головоломка, 10 хвилин улюбленої теми, фіджет, щось хрумке чи кисле.'
			},
			{ en: 'Set a timer so it stays a snack.', uk: 'Постав таймер, щоб це лишилося «перекусом».' }
		],
		durationSec: 600,
		widget: 'timer',
		fits: {
			emotions: { restless: 4, exhaustion: 0.5 },
			quadrants: {}
		}
	},
	orient: {
		id: 'orient',
		bodyFocus: false,
		title: { en: 'Slowly look around', uk: 'Повільно роззирнись' },
		why: {
			en: 'Gently orienting to the room tells the nervous system you’re safe, with almost no effort.',
			uk: 'Повільно оглянути кімнату — майже без зусиль сказати нервовій системі, що ти в безпеці.'
		},
		steps: [
			{
				en: 'Without hurrying, turn your head and look around the room.',
				uk: 'Не поспішаючи, поверни голову й оглянь кімнату.'
			},
			{
				en: 'Let your eyes rest on anything pleasant or interesting.',
				uk: 'Дай погляду зупинитися на чомусь приємному чи цікавому.'
			},
			{ en: 'Find 3 things of one colour.', uk: 'Знайди 3 речі одного кольору.' }
		],
		fits: {
			emotions: { shutdown: 2.5, anxiety: 2, panic: 1.5, overload: 0.5 },
			quadrants: { highUnpleasant: 1, lowUnpleasant: 1 }
		}
	},
	distance: {
		id: 'distance',
		bodyFocus: false,
		title: { en: 'Step away', uk: 'Відійди' },
		why: {
			en: 'Leaving a trigger is not avoidance — it’s choosing when to deal with it.',
			uk: 'Відійти від тригера — не втеча, а вибір, коли з ним мати справу.'
		},
		steps: [
			{
				en: 'Physically move away, close the tab or chat, mute the conversation.',
				uk: 'Фізично відійди, закрий вкладку чи чат, вимкни звук розмови.'
			},
			{
				en: '“I need a few minutes, I’ll come back” is a complete sentence.',
				uk: '«Мені треба кілька хвилин, я повернуся» — цього достатньо.'
			}
		],
		fits: {
			emotions: { anger: 2.5, disgust: 3.5, overload: 2, hurt: 1.5 },
			quadrants: { highUnpleasant: 1 }
		}
	},
	savor: {
		id: 'savor',
		bodyFocus: false,
		title: { en: 'Save this moment', uk: 'Збережи цей момент' },
		why: {
			en: 'Good states are easy to forget. Noticing what caused one helps you find it again.',
			uk: 'Хороші стани легко забуваються. Помітити, що їх спричинило, — допомога знайти їх знову.'
		},
		steps: [
			{ en: 'What made this happen? Who, where, what?', uk: 'Що це спричинило? Хто, де, що?' },
			{
				en: 'Add a note below so future-you can read it on a hard day.',
				uk: 'Додай нотатку нижче — щоб прочитати у важкий день.'
			}
		],
		fits: {
			emotions: { calm: 4, joy: 4 },
			quadrants: { highPleasant: 2, lowPleasant: 2 }
		}
	}
};

/** Used when nothing is known at all — safe, outward, low-effort. */
export const FALLBACK_TOOLS: ToolId[] = ['grounding54321', 'reduceInput', 'rest', 'warmDrink'];
