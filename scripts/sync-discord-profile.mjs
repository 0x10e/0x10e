import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const id = '558968680160034817';
const fallbackBanner = 'a_e62f7c6023aed06faa04640b84afc5bc';
const output = resolve(process.argv[2] || 'docs/assets/discord');
const token = process.env.DISCORD_BOT_TOKEN;
const hashPattern = /^(a_)?[a-f0-9]{32}$/i;
const imageLimit = 10 * 1024 * 1024;

async function request(url, options) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000), ...options });
  if (!response.ok) throw new Error(`${new URL(url).hostname} HTTP ${response.status}`);
  return response;
}

async function getUser() {
  const lanyard = async () => {
    const { success, data } = await (await request(`https://api.lanyard.rest/v1/users/${id}`)).json();
    if (!success) throw new Error('Lanyard profil verisi vermedi.');
    return data.discord_user;
  };
  if (!token) {
    const user = await lanyard();
    // Lanyard banner vermez; kimliği dcdn.dstn.to'dan alınır, erişilemezse yedek kullanılır.
    const banner = await request(`https://dcdn.dstn.to/profile/${id}`)
      .then((response) => response.json())
      .then((profile) => profile?.user?.id === id && hashPattern.test(profile.user.banner) ? profile.user.banner : null)
      .catch(() => null);
    return { ...user, banner };
  }

  const discord = await request(`https://discord.com/api/v10/users/${id}`, {
    headers: { Authorization: `Bot ${token}` },
  });
  return discord.json();
}

async function downloadImage(folder, hash, label, size) {
  if (!hash) return null;
  if (!hashPattern.test(hash)) throw new Error(`${label} görsel kimliği geçersiz.`);
  const extension = hash.startsWith('a_') ? 'gif' : 'png';
  const response = await request(`https://cdn.discordapp.com/${folder}/${id}/${hash}.${extension}?size=${size}`);
  if (response.headers.get('content-type')?.split(';')[0] !== `image/${extension}`
      || Number(response.headers.get('content-length')) > imageLimit) {
    throw new Error(`${label} görseli beklendiği biçimde gelmedi.`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > imageLimit) throw new Error(`${label} dosya boyutu geçersiz.`);
  return { name: `profile-${label}-${hash}.${extension}`, bytes };
}

const user = await getUser();
if (user?.id !== id || typeof user.username !== 'string' || !user.username) {
  throw new Error('Dönen Discord profili istenen hesaba ait değil.');
}

const [avatar, banner] = await Promise.all([
  downloadImage('avatars', user.avatar, 'avatar', 256),
  downloadImage('banners', user.banner, 'banner', 1024),
]);
const publishedBanner = banner || (!token && await downloadImage('banners', fallbackBanner, 'banner', 1024).catch(() => null));

const profile = {
  user: {
    id,
    username: user.username,
    global_name: typeof user.global_name === 'string' ? user.global_name : null,
    avatar: user.avatar || null,
    banner: user.banner || (publishedBanner ? fallbackBanner : null),
    public_flags: Number.isSafeInteger(user.public_flags) ? user.public_flags : 0,
  },
  avatarImage: avatar?.name || null,
  bannerImage: publishedBanner?.name || null,
};

await mkdir(output, { recursive: true });
await Promise.all([avatar, publishedBanner].filter(Boolean).map(({ name, bytes }) => writeFile(resolve(output, name), bytes)));
await writeFile(resolve(output, 'profile.json'), JSON.stringify(profile, null, 2) + '\n');
console.log('Discord profil bilgisi ve erişilebilen görseller yayına hazır.');
