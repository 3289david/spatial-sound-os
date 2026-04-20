// Pollinations.ai integration — AI features for Spatial Sound OS
// Uses text generation (free, no key) and image generation

const IMAGE_BASE = 'https://image.pollinations.ai/prompt';

export interface AIMoodRecommendation {
  mood: string;
  sounds: string[];
  description: string;
  color: string;
}

export interface AISceneDescription {
  title: string;
  description: string;
  imagePrompt: string;
}

export async function aiRecommendMix(context: {
  timeOfDay: string;
  currentSounds: string[];
  userMood?: string;
}): Promise<AIMoodRecommendation> {
  const systemPrompt = `You are an ambient sound expert AI for "Spatial Sound OS". 
You recommend sound mixes based on time, mood, and context.
Always respond in valid JSON with this exact schema:
{"mood":"string","sounds":["soundId1","soundId2","soundId3"],"description":"1-2 sentences","color":"hex color"}

Available sound IDs: white-noise, pink-noise, brown-noise, blue-noise, violet-noise, gray-noise, rain, heavy-rain, light-rain, rain-on-window, rain-on-tent, rain-on-leaves, thunder, distant-thunder, ocean, waves, underwater, tide-pool, river, stream, waterfall, dripping, wind, strong-wind, breeze, wind-chimes, howling-wind, rustling-leaves, birds, morning-birds, owl, crickets, frogs, cicadas, whale, seagulls, forest, jungle, meadow, swamp, cave, desert-wind, campfire, fireplace, candle, bonfire, crackling-wood, cafe, library, train, airplane, city-rain, keyboard, clock, fan, air-conditioner, washer, refrigerator, vinyl-crackle, tv-static, lo-fi, jazz-cafe, ambient-pad, ethereal, space-drone, crystal-bowls, tibetan-bowls, om-chant, wind-harp, binaural-alpha, binaural-beta, binaural-theta, binaural-delta, binaural-gamma, isochronic-10hz, isochronic-6hz, solfeggio-528, solfeggio-432, drone-c, drone-om, chord-pad-major, chord-pad-minor`;

  const userMessage = `Time: ${context.timeOfDay}. ${context.currentSounds.length > 0 ? `Currently playing: ${context.currentSounds.join(', ')}.` : 'Nothing playing.'} ${context.userMood ? `User feels: ${context.userMood}.` : ''} Recommend a sound mix.`;

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        jsonMode: true,
      }),
    });

    if (!res.ok) throw new Error(`AI error: ${res.status}`);
    const { result } = await res.json();

    // Extract JSON from response
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('AI recommendation failed:', e);
    // Fallback
    return {
      mood: 'Calm',
      sounds: ['brown-noise', 'rain', 'fireplace'],
      description: 'A warm, calming mix to help you relax.',
      color: '#7c3aed',
    };
  }
}

export async function aiGenerateScene(activeSounds: string[]): Promise<AISceneDescription> {
  const systemPrompt = `You are a creative scene writer for an ambient sound app. Given active sounds, describe the scene they create.
Respond in valid JSON: {"title":"short title","description":"2-3 atmospheric sentences","imagePrompt":"a detailed prompt for generating an ambient landscape image, photorealistic, cinematic lighting, moody"}`;

  const userMessage = `Active sounds: ${activeSounds.join(', ')}. Describe the scene.`;

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        jsonMode: true,
      }),
    });

    if (!res.ok) throw new Error(`AI error: ${res.status}`);
    const { result } = await res.json();
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('AI scene generation failed:', e);
    return {
      title: 'Ambient Scene',
      description: 'A peaceful atmosphere created by your sound selection.',
      imagePrompt: 'peaceful ambient landscape, cinematic, moody lighting',
    };
  }
}

export function getAIImageUrl(prompt: string, width = 800, height = 400): string {
  const encoded = encodeURIComponent(prompt);
  return `${IMAGE_BASE}/${encoded}?width=${width}&height=${height}&nologo=true&seed=${Math.floor(Math.random() * 99999)}`;
}

export async function aiAutoMix(
  timeOfDay: string,
  mood: string,
): Promise<{ sounds: { id: string; volume: number }[]; name: string }> {
  const systemPrompt = `You are an AI DJ for "Spatial Sound OS". Create an auto-mix.
Respond in valid JSON: {"name":"Mix Name","sounds":[{"id":"soundId","volume":0.0-1.0}]}
Use 3-5 sounds. Set appropriate volumes.

Available sound IDs: white-noise, pink-noise, brown-noise, blue-noise, rain, heavy-rain, light-rain, rain-on-window, thunder, distant-thunder, ocean, waves, river, stream, waterfall, wind, breeze, wind-chimes, birds, morning-birds, crickets, frogs, forest, jungle, campfire, fireplace, cafe, library, train, city-rain, fan, vinyl-crackle, lo-fi, ambient-pad, ethereal, space-drone, crystal-bowls, tibetan-bowls, binaural-alpha, binaural-beta, binaural-theta, binaural-delta, drone-c, chord-pad-major, chord-pad-minor`;

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Time: ${timeOfDay}. Mood: ${mood}. Create a mix.` },
        ],
        jsonMode: true,
      }),
    });

    if (!res.ok) throw new Error(`AI error: ${res.status}`);
    const { result } = await res.json();
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('AI auto-mix failed:', e);
    return {
      name: 'Default Mix',
      sounds: [
        { id: 'brown-noise', volume: 0.5 },
        { id: 'rain', volume: 0.4 },
        { id: 'fireplace', volume: 0.3 },
      ],
    };
  }
}
