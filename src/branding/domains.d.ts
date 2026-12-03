export interface DomainBrand{readonly key:string;readonly name:string;readonly primary:string;readonly aliases:readonly string[];readonly origin:string}
export const DOMAIN_BRANDS:readonly DomainBrand[];
export const SEO_ORIGIN:string;
export const PUBLIC_HOSTS:readonly string[];
export function knownBrand(hostname:unknown):DomainBrand|undefined;
export function domainBrand(location?:{hostname?:string}):DomainBrand;
export function canonicalOrigin(location?:{hostname?:string}):string;
export function publicHostname(hostname:unknown):boolean;
export function requestBrand(host:unknown):DomainBrand;
export function trustedRequestOrigin(host:string):string;
export const DEFAULT_PROFILES:Readonly<Record<string,any>>;
