/** One system + user prompt that must be answered with a JSON object (see runJsonTask in the providers). */
export interface JsonTask {
  system: string;
  user: string;
  maxTokens: number;
}
