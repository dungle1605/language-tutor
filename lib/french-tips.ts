/**
 * French Pronunciation & Grammar Tips
 * Mappings for common French learner mistakes and coaching tips.
 */

export interface PronunciationTip {
  pattern: RegExp;
  tip: string;
}

export interface GrammarTip {
  pattern: RegExp;
  tip: string;
}

/**
 * Pronunciation tips for French-specific sounds.
 * These fire when the AI detects the learner is struggling with a sound.
 */
export const PRONUNCIATION_TIPS: PronunciationTip[] = [
  {
    // Nasal vowels: an, en
    pattern: /\b(an|en|dans|grand|blanc|enfant|temps|vent|cent|ment|ent)\b/i,
    tip: "The French 'an'/'en' is a nasal vowel — air passes through your nose. Your mouth is open like 'ah' but the sound resonates nasally. Don't say the 'n' at the end.",
  },
  {
    // Nasal vowels: in, ain, ein
    pattern: /\b(in|ain|ein|vin|pain|main|bien|fin|lin|pin)\b/i,
    tip: "The French 'in'/'ain' is a nasal vowel. Press the back of your tongue up and let the sound come through your nose. It's shorter and more clipped than the English 'an' sound.",
  },
  {
    // Nasal vowels: on
    pattern: /\b(on|bon|non|son|ton|mon|don|fond|pont|long)\b/i,
    tip: "The French 'on' is a nasal vowel — round your lips as if saying 'oh' but let the air flow through your nose. Don't pronounce the final 'n'.",
  },
  {
    // Nasal vowels: un
    pattern: /\b(un|brun|lundi|chacun|parfum)\b/i,
    tip: "The French 'un' is a nasal vowel similar to 'in' but with slightly rounded lips. Many French speakers today merge it with 'in' — either pronunciation is acceptable.",
  },
  {
    // The French R
    pattern: /\b(r[aeiouéèêàâùûîïôœ]|[aeiouéèêàâùûîïôœ]r)\b/i,
    tip: "The French R is made at the back of the throat — it's a gentle gargling sound, not like the English R. Try saying 'ah' then tighten the back of your throat slightly.",
  },
  {
    // U vs OU
    pattern: /\b(tu|du|vu|nu|sur|pur|but|lu|mu|bu|su|ru)\b/i,
    tip: "The French 'u' (as in 'tu') is different from 'ou' (as in 'vous'). For 'u': round your lips tightly as if to say 'oo', then try to say 'ee' without moving your lips.",
  },
  {
    // OU sound
    pattern: /\b(ou|vous|nous|tout|sous|pour|tour|jour|coup)\b/i,
    tip: "The French 'ou' is like the English 'oo' in 'moon'. Round your lips and push them forward slightly. Don't confuse it with the French 'u' — 'vous' and 'vu' sound very different!",
  },
  {
    // Silent final consonants
    pattern: /\b\w+(s|t|d|x|z|p)\b/i,
    tip: "In French, most final consonants are silent. Words like 'chat', 'vous', 'grand' — don't pronounce the last letter unless the next word starts with a vowel (that's liaison!).",
  },
  {
    // Liaison
    pattern: /\b(les|des|mes|ses|ces|nos|vos|aux|ils|elles|on|en|un|nous|vous)\s+[aeiouéèêàâùûîïôœh]/i,
    tip: "Liaison: when a word ending in a silent consonant is followed by a word starting with a vowel, you link them. 'Les amis' → say 'lezami'. 'Ils ont' → 'ilzont'.",
  },
  {
    // EU sound
    pattern: /\b(eu|eux|feu|jeu|peu|peur|coeur|leur|bleu|vieux)\b/i,
    tip: "The French 'eu' sound doesn't exist in English. Round your lips as for 'o', then try to say 'eh'. For 'feu' (fire), your lips stay rounded while you make an 'uh' sound.",
  },
];

/**
 * Grammar coaching tips for French learner mistakes.
 * These fire when the AI detects common French grammar errors in learner speech.
 */
export const GRAMMAR_TIPS: GrammarTip[] = [
  {
    // Gender agreement: un/une confusion
    pattern: /\b(un|une)\s+\w+/i,
    tip: "Remember gender in French: 'un' is masculine, 'une' is feminine. Adjectives must agree too — 'un grand garçon' but 'une grande fille'. Try to learn the gender with each new noun.",
  },
  {
    // Article usage: le/la/les/l'
    pattern: /\b(le|la|les|l')\s+\w+/i,
    tip: "French articles agree with the noun's gender and number. 'Le' for masculine singular, 'la' for feminine singular, 'les' for all plurals, and 'l'' before vowel sounds.",
  },
  {
    // Avoir vs être for passé composé
    pattern: /\b(j'ai|tu as|il a|elle a|nous avons|vous avez|ils ont|elles ont)\s+(été|allé|venu|parti|arrivé|né|mort)\b/i,
    tip: "Some verbs use 'être' (not 'avoir') in the passé composé — mainly movement and state-change verbs. 'Je suis allé(e)', not 'j'ai allé'. Remember DR MRS VANDERTRAMP verbs!",
  },
  {
    // Past participle agreement
    pattern: /\b(je suis|tu es|il est|elle est|nous sommes|vous êtes|ils sont|elles sont)\s+\w+(é|i|u)\b/i,
    tip: "With 'être' verbs, the past participle agrees with the subject. Add '-e' for feminine, '-s' for plural: 'Elle est allée', 'Ils sont partis', 'Elles sont parties'.",
  },
  {
    // Negation: ne...pas
    pattern: /\b(ne|n')\b(?!.*\bpas\b)/i,
    tip: "French negation wraps around the verb: 'ne...pas'. 'Je ne parle pas français' (I don't speak French). In spoken French, the 'ne' is often dropped, but keep it in formal writing.",
  },
  {
    // Subject-verb agreement
    pattern: /\b(je|tu|il|elle|on|nous|vous|ils|elles)\s+\w+/i,
    tip: "French verbs change ending for each subject pronoun. Even if they sound the same, the spellings differ: 'je parle', 'tu parles', 'il parle' — but all sound like 'parl'.",
  },
  {
    // De + article contraction
    pattern: /\bde (le|les)\b/i,
    tip: "In French, 'de + le' contracts to 'du', and 'de + les' contracts to 'des'. Never say 'de le magasin' — it's 'du magasin'. And 'de les amis' → 'des amis'.",
  },
  {
    // À + article contraction
    pattern: /\bà (le|les)\b/i,
    tip: "In French, 'à + le' contracts to 'au', and 'à + les' contracts to 'aux'. Say 'au cinéma' (not 'à le cinéma') and 'aux enfants' (not 'à les enfants').",
  },
];

/**
 * Get a pronunciation tip relevant to the given text.
 * Returns the first matching tip, or null if none match.
 */
export function getPronunciationTip(text: string): string | null {
  for (const entry of PRONUNCIATION_TIPS) {
    if (entry.pattern.test(text)) {
      return entry.tip;
    }
  }
  return null;
}

/**
 * Get a grammar tip relevant to the given text.
 * Returns the first matching tip, or null if none match.
 */
export function getGrammarTip(text: string): string | null {
  for (const entry of GRAMMAR_TIPS) {
    if (entry.pattern.test(text)) {
      return entry.tip;
    }
  }
  return null;
}
