/**
 * Email address check shared by the forms (client) and the API routes (server). Deliberately
 * simple, but it refuses the characters an address list or display name needs (`, ; < > ( ) " '`),
 * so a value can never smuggle a second recipient into the Reply-To header.
 */
export const EMAIL_RE = /^[^\s@,;<>()"']+@[^\s@,;<>()"']+\.[^\s@,;<>()"']+$/

export const isEmail = (s: string) => EMAIL_RE.test(s)
