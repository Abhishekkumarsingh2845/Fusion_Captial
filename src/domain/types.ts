export type LaunchLinks = {
  patch: {
    small: string | null;
    large: string | null;
  } | null;
  presskit?: string | null;
  webcast?: string | null;
  wikipedia?: string | null;
  article?: string | null;
};

export type LaunchRaw = {
  id: string;
  name: string;
  date_utc: string;
  success: boolean | null;
  upcoming: boolean;
  details?: string | null;
  rocket: string | null;
  launchpad: string | null;
  links: LaunchLinks;
};

export type Rocket = {
  id: string;
  name: string;
  type: string;
  description?: string;
};

export type Launchpad = {
  id: string;
  name: string;
  locality?: string;
  region?: string;
  details?: string;
};

export type LaunchListItem = {
  id: string;
  missionName: string;
  launchDateUtc: string;
  rocketId: string | null;
  rocketName: string | null;
  status: 'success' | 'failed' | 'upcoming';
  missionPatchSmall: string | null;
};

export type LaunchDetail = {
  id: string;
  missionName: string;
  launchDateUtc: string;
  status: 'success' | 'failed' | 'upcoming';
  missionPatchLarge: string | null;
  missionDetails: string | null;
  rocket: Rocket | null;
  launchpad: Launchpad | null;
  links: LaunchLinks;
};
