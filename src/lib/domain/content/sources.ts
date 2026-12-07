import type { Localized } from '../types.js';

export interface Source {
	title: Localized;
	cite: string;
	url: string;
}

/** Research and resources the app's design draws on (shown in Settings → About). */
export const SOURCES: Source[] = [
	{
		title: {
			en: 'Alexithymia, not autism, is associated with impaired interoception',
			uk: 'Труднощі з відчуттям тіла повʼязані з алекситимією, а не з аутизмом'
		},
		cite: 'Shah et al., Cortex, 2016',
		url: 'https://pubmed.ncbi.nlm.nih.gov/27253723/'
	},
	{
		title: { en: 'Bodily maps of emotions', uk: 'Тілесні карти емоцій' },
		cite: 'Nummenmaa et al., PNAS, 2014',
		url: 'https://pubmed.ncbi.nlm.nih.gov/24379370/'
	},
	{
		title: {
			en: 'Brief structured respiration practices enhance mood (cyclic sighing)',
			uk: 'Короткі дихальні практики покращують настрій (циклічне зітхання)'
		},
		cite: 'Balban et al., Cell Reports Medicine, 2023',
		url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/'
	},
	{
		title: {
			en: 'Interoceptive training to target anxiety in autistic adults (ADIE)',
			uk: 'Тренування інтероцепції для зниження тривоги в аутичних дорослих (ADIE)'
		},
		cite: 'Quadt et al., EClinicalMedicine, 2021',
		url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8350004/'
	},
	{
		title: {
			en: 'Interoception and mental wellbeing in autistic people',
			uk: 'Інтероцепція та психічне здоровʼя аутичних людей'
		},
		cite: 'National Autistic Society',
		url: 'https://www.autism.org.uk/advice-and-guidance/professional-practice/interoception-wellbeing'
	},
	{
		title: { en: 'Autistic meltdowns and shutdowns', uk: 'Аутичні мелтдауни та шатдауни' },
		cite: 'NHS Leicestershire Partnership',
		url: 'https://leicspart.nhs.uk/autism-space/health-and-lifestyle/meltdowns-and-shutdowns'
	}
];
