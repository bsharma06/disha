/**
 * Site-wide settings. Social profiles are placeholders until the accounts
 * exist: set `url` to the real profile link and the icon becomes active.
 */
import { siYoutube, siInstagram, siWhatsapp, siTelegram, siX, siGithub, type SimpleIcon } from 'simple-icons';

export interface SocialLink {
  icon: SimpleIcon;
  /** null = not live yet; rendered as a dimmed "coming soon" placeholder. */
  url: string | null;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { icon: siYoutube, url: null },
  { icon: siInstagram, url: null },
  { icon: siWhatsapp, url: null }, // WhatsApp channel
  { icon: siTelegram, url: null }, // Telegram channel
  { icon: siX, url: null },
  { icon: siGithub, url: null }, // public content repository
];
