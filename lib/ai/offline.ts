import type { TutorType } from '@/lib/ai/types';

const FRENCH_OFFLINE_RESPONSES = [
  "Bonjour ! Je m'appelle Amélie, votre tutrice de français. Enchanté(e) de faire votre connaissance ! De quoi voulez-vous parler aujourd'hui ? [REPEAT: \"Enchanté de vous rencontrer, Amélie !\"]",
  "C'est merveilleux ! Pouvez-vous m'en dire plus ? J'adore écouter vos histoires. [TIP: In French, remember that 'plus' at the end of a sentence is pronounced — the 's' is not silent here!]",
  "Très bien ! Vous faites de grands progrès. [REPEAT: \"J'aime apprendre le français chaque jour.\"] Essayez de dire cette phrase !",
  "Intéressant ! Dites-moi, qu'est-ce que vous aimez faire pendant votre temps libre ?",
  "Bravo ! Continuez à pratiquer — vous vous améliorez tellement. [REPEAT: \"C'est en forgeant qu'on devient forgeron.\"] [TIP: The French R in 'forgeant' and 'forgeron' is made at the back of the throat, like a gentle gargle.]",
  "Pouvez-vous me parler de votre plat préféré ? J'adore entendre parler des différentes cuisines du monde !",
];

const ENGLISH_OFFLINE_RESPONSES = [
  "Hello! I'm Luna, your English tutor. Nice to meet you! What would you like to talk about today? [REPEAT: \"Nice to meet you, Luna!\"]",
  "That's wonderful! Can you tell me more? I love listening to your stories. [TIP: Remember to use 'the' before a specific noun — 'I went to the store' not 'I went to store'.]",
  "Well done! You're making great progress. [REPEAT: \"I enjoy learning English every day.\"] Try saying that phrase!",
  "Interesting! Tell me, what do you like to do in your free time?",
  "Excellent! Keep practicing — you're improving so much. [REPEAT: \"Practice makes perfect.\"] [TIP: The 'th' sound in 'the' is voiced — touch your top teeth with your tongue.]",
  "Can you tell me about your favorite food? I love learning about different cuisines!",
];

export function getOfflineResponse(userText?: string, tutor: TutorType = 'fr'): string {
  const text = (userText || "").toLowerCase();

  if (tutor === 'en') {
    if (text.match(/\b(hello|hi|hey|bonjour)\b/)) {
      return "Hello! Nice to meet you! How are you feeling today? [REPEAT: \"I'm doing great, thank you!\"] [TIP: 'How are you' is the most common English greeting — practice saying it smoothly.]";
    }
    if (text.match(/\b(food|eat|pizza|burger|cook)\b/)) {
      return "I love talking about food! What's your favorite meal? [REPEAT: \"My favorite food is pizza.\"] [TIP: Use 'is' for one thing ('my favorite food is...') and 'are' for multiple ('my favorite foods are...').]";
    }
    if (text.match(/\b(travel|trip|visit|city|country)\b/)) {
      return "Traveling is a wonderful way to learn! If you could visit any country, where would you go? [TIP: 'Would' is used for hypothetical situations — 'I would go to Japan' means it's a dream, not a plan.]";
    }
    if (text.match(/\b(name|who are you|luna)\b/)) {
      return "I'm Luna, your English tutor! And you — what's your name? [TIP: When introducing yourself, say 'My name is...' or simply 'I'm...' — both are correct!]";
    }
    
    // Stateless fallback instead of module-level counter
    return ENGLISH_OFFLINE_RESPONSES[Math.floor(Math.random() * ENGLISH_OFFLINE_RESPONSES.length)];
  }

  // French offline responses (default)
  if (text.match(/\b(hello|hi|hey|bonjour|salut|bonsoir)\b/)) {
    return "Bonjour ! Ravie de vous rencontrer. Comment vous sentez-vous aujourd'hui ? [REPEAT: \"Je vais très bien, merci !\"] [TIP: The French R in 'ravie' is made at the back of the throat — try a gentle gargling sound.]";
  }
  if (text.match(/\b(story|tale|histoire|conte)\b/)) {
    return "Il était une fois un(e) étudiant(e) brillant(e) qui apprenait le français. Dites-moi, quels types d'histoires aimez-vous ? [TIP: 'Il était une fois' uses the imperfect tense — great for telling stories about the past!]";
  }
  if (text.match(/\b(food|eat|manger|nourriture|faim|pizza|fromage|croissant)\b/)) {
    return "J'adore parler de nourriture ! Quel est votre plat préféré ? [REPEAT: \"Mon plat préféré est le fromage.\"] [TIP: In 'fromage', the French R is at the back of your throat — practice: 'frrromage'!]";
  }
  if (text.match(/\b(hobby|hobbies|loisir|temps libre|amusement|jouer)\b/)) {
    return "Les loisirs sont très importants ! J'adore vous aider à apprendre. Qu'est-ce que vous aimez faire pour vous amuser ? [TIP: 'Qu'est-ce que' is a common way to ask 'what' — literally 'what is it that'. It's used constamment in spoken French!]";
  }
  if (text.match(/\b(name|nom|qui êtes-vous|who are you|amélie)\b/)) {
    return "Je m'appelle Amélie, votre tutrice de français. Et vous, comment vous appelez-vous ? [TIP: 'Je m'appelle' literally means 'I call myself' — it's how French speakers say their name!]";
  }
  if (text.match(/\b(weather|météo|soleil|pluie|chaud|froid|temps)\b/)) {
    return "La météo influence souvent notre humeur ! Quel temps fait-il chez vous aujourd'hui ? [REPEAT: \"Il fait beau aujourd'hui.\"] [TIP: In French, you say 'il fait' (it makes) for weather — 'il fait chaud' (it's hot), 'il fait froid' (it's cold).]";
  }
  if (text.match(/\b(travel|voyage|pays|ville|visiter|paris|france)\b/)) {
    return "Voyager est une excellente façon d'apprendre ! Si vous pouviez visiter n'importe quel pays, où iriez-vous ? [TIP: 'Si vous pouviez' uses the conditional — a very useful French tense for hypotheticals. 'Pouviez' comes from 'pouvoir' (to be able to).]";
  }

  // Stateless fallback instead of module-level counter
  return FRENCH_OFFLINE_RESPONSES[Math.floor(Math.random() * FRENCH_OFFLINE_RESPONSES.length)];
}
