import OpenAI from "openai";
import config from "../config";
import logger from "../logger";
import { fallbackAudioBuffer } from "./fallbackAudio";

const client = new OpenAI({ apiKey: config.openAI.apiKey });

export const synthesizeNarration = async (text: string): Promise<Buffer> => {
  try {
    const payload: Record<string, unknown> = {
      model: config.openAI.ttsModel,
      voice: config.openAI.ttsVoice,
      input: text,
      format: "mp3",
    };

    const mp3 = await client.audio.speech.create(payload as unknown as OpenAI.Audio.SpeechCreateParams);

    return Buffer.from(await mp3.arrayBuffer());
  } catch (error) {
    logger.error("tts.generate.error", {
      message: error instanceof Error ? error.message : "unknown error",
    });
    return Buffer.from(fallbackAudioBuffer);
  }
};
