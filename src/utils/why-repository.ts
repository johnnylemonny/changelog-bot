/** Shared repository identity used to validate WHY pull request and issue links. */
export type WhyRepositoryIdentity = {
  /** Repository owner or organization. */
  owner: string;
  /** Repository name. */
  repo: string;
  /** Web hostname used by repository links (defaults to github.com). */
  host?: string;
};
