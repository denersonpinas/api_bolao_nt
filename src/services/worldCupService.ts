import axios from 'axios';
import https from 'https';
import { env } from '../config/env';

interface FootballDataTeam {
  id: number;
  name: string | null;
  crest: string | null;
}

interface FootballDataMatch {
  id: number;
  utcDate: string;
  status: string;
  matchday: number | null;
  stage: string;
  group: string | null;
  homeTeam: FootballDataTeam;
  awayTeam: FootballDataTeam;
  score: {
    duration: string;
    fullTime: { home: number | null; away: number | null };
    penalties: { home: number | null; away: number | null } | null;
  };
}

export interface NormalizedGame {
  externalId: number;
  utcDate: Date;
  status: string;
  stage: string;
  group: string | null;
  matchday: number | null;
  homeTeamName: string | null;
  homeTeamFlag: string | null;
  awayTeamName: string | null;
  awayTeamFlag: string | null;
  homeScore: number | null;
  awayScore: number | null;
  duration: string | null;
  penaltyHomeScore: number | null;
  penaltyAwayScore: number | null;
}

export class WorldCupService {
  private readonly apiClient = axios.create({
    baseURL: env.footballApi.baseUrl,
    headers: { 'X-Auth-Token': env.footballApi.apiKey },
    // Em desenvolvimento, proxies locais (Proxyman, Charles, etc.) usam
    // certificados auto-assinados que causam SELF_SIGNED_CERT_IN_CHAIN.
    httpsAgent:
      env.nodeEnv === 'development'
        ? new https.Agent({ rejectUnauthorized: false })
        : undefined,
  });

  async fetchMatches(): Promise<NormalizedGame[]> {
    const response = await this.apiClient.get<{ matches: FootballDataMatch[] }>(
      '/competitions/WC/matches',
      { params: { season: 2026 } },
    );

    return response.data.matches.map((match) => ({
      externalId: match.id,
      utcDate: new Date(match.utcDate),
      status: match.status,
      stage: match.stage,
      group: match.group,
      matchday: match.matchday,
      homeTeamName: match.homeTeam.name || null,
      homeTeamFlag: match.homeTeam.crest || null,
      awayTeamName: match.awayTeam.name || null,
      awayTeamFlag: match.awayTeam.crest || null,
      homeScore: match.score.fullTime.home,
      awayScore: match.score.fullTime.away,
      duration: match.score.duration || null,
      penaltyHomeScore: match.score.penalties?.home ?? null,
      penaltyAwayScore: match.score.penalties?.away ?? null,
    }));
  }
}
