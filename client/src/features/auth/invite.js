/** The invite in a link to join a Circle, if the path is one. */
export const readInvite = (path) => path?.match(/^\/circle\/join\/([\w-]+)$/)?.[1];
