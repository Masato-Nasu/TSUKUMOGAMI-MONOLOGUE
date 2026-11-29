const moduleURL = 'https://masato-lab.pages.dev/shared/ai/client.mjs';
export async function requestAI(profile, options) {
  const client = await import(/* webpackIgnore: true */ moduleURL);
  return client.requestAI(profile, options);
}
