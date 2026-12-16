// Signs in to Google Play from GitHub Actions without any key file. GitHub proves which
// repository and branch is running (workload identity); the "Pahun Play" Google Cloud project
// accepts only Techshy-Private-Limited/Pahun-App on main and lets it act as the play-upload
// service account, which Play Console allows to release Pahun only.
//
// Settings come from two repository variables (Settings > Secrets and variables > Actions >
// Variables), both public identifiers, not secrets:
//   PLAY_WIF_PROVIDER  projects/<project number>/locations/global/workloadIdentityPools/github/providers/pahun-repo
//   PLAY_UPLOAD_ACCOUNT  play-upload@<pahun-play project id>.iam.gserviceaccount.com

export const PACKAGE = 'in.pahun.app';
export const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}`;
export const UPLOAD_API = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE}`;

export async function call(url, opts = {}, what = url) {
  const r = await fetch(url, opts);
  const text = await r.text();
  if (!r.ok) throw new Error(`${what}: HTTP ${r.status} ${text.slice(0, 600)}`);
  return text ? JSON.parse(text) : {};
}

export const post = (body, token) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: JSON.stringify(body),
});

/** A one-hour Google Play access token for the play-upload account. */
export async function playToken() {
  const provider = process.env.PLAY_WIF_PROVIDER;
  const account = process.env.PLAY_UPLOAD_ACCOUNT;
  if (!provider || !account) throw new Error('Set the PLAY_WIF_PROVIDER and PLAY_UPLOAD_ACCOUNT repository variables (see scripts/play/auth.mjs).');
  const { ACTIONS_ID_TOKEN_REQUEST_URL: idUrl, ACTIONS_ID_TOKEN_REQUEST_TOKEN: idToken } = process.env;
  if (!idUrl || !idToken) throw new Error('Run this from a GitHub workflow with permission id-token: write.');

  // 1. GitHub's signed statement of which repository and branch this run is.
  const audience = `//iam.googleapis.com/${provider}`;
  const { value: githubJwt } = await call(
    `${idUrl}&audience=${encodeURIComponent(audience)}`,
    { headers: { Authorization: `Bearer ${idToken}` } },
    'GitHub identity',
  );

  // 2. Google swaps it for a short-lived pass, then 3. a pass for the play-upload account.
  const sts = await call(
    'https://sts.googleapis.com/v1/token',
    post({
      grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
      audience,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
      subject_token: githubJwt,
      subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    }),
    'Google token exchange',
  );
  const { accessToken } = await call(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${account}:generateAccessToken`,
    post({ scope: ['https://www.googleapis.com/auth/androidpublisher'], lifetime: '3600s' }, sts.access_token),
    'play-upload account',
  );
  return accessToken;
}

/** Runs fn inside one Play "edit" and commits it; the edit is thrown away if anything fails. */
export async function withEdit(token, fn) {
  const edit = await call(`${API}/edits`, post({}, token), 'Start Play edit');
  const auth = { Authorization: `Bearer ${token}` };
  try {
    await fn(edit.id, auth);
    await call(`${API}/edits/${edit.id}:commit`, post({}, token), 'Commit');
  } catch (e) {
    await fetch(`${API}/edits/${edit.id}`, { method: 'DELETE', headers: auth }).catch(() => {});
    throw e;
  }
}
