// Password generator with uniform sampling over the accepted password set.
// No network, storage, or server-side generation. Uses unbiased Web Crypto sampling.
(function(global){
  'use strict';
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LETTERS = UPPER + LOWER;
  const DIGITS = '0123456789';
  const SYMBOLS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
  const MAX_RANDOM = 0x100000000;
  const MIN_LENGTH = 16;
  const MAX_LENGTH = 64;
  function choice(chars){
    if (!global.crypto || typeof global.crypto.getRandomValues !== 'function') throw new Error('Secure random generation is unavailable');
    const limit = Math.floor(MAX_RANDOM / chars.length) * chars.length;
    const rand = new Uint32Array(1);
    let n;
    for(let attempt=0;attempt<128;attempt++){
      global.crypto.getRandomValues(rand); n = rand[0];
      if(n < limit) return chars[n % chars.length];
    }
    throw new Error('Secure random sampling failed');
  }
  // Independent uniform draws, conditioned on the requested character classes.
  // Reject the whole candidate rather than inserting mandatory characters.
  function generatePassword(level='Strong', length=16){
    if (typeof window !== 'undefined' && global.isSecureContext !== true) throw new Error('Secure browser context required');
    if (!Number.isInteger(length) || length<MIN_LENGTH || length>MAX_LENGTH) throw new RangeError('Password length must be an integer from 16 to 64');
    let chars, required;
    if(level==='Weak'){chars=LETTERS;required=[];}
    else if(level==='Medium'){chars=LETTERS+DIGITS;required=[LETTERS,DIGITS];}
    else if(level==='Strong'){chars=LETTERS+DIGITS+SYMBOLS;required=[LOWER,UPPER,DIGITS,SYMBOLS];}
    else throw new RangeError('Unknown character set');
    for(let attempt=0;attempt<128;attempt++){
      const candidate=Array.from({length},()=>choice(chars)).join('');
      if(required.every(group=>Array.from(candidate).some(c=>group.includes(c)))) return candidate;
    }
    throw new Error('Secure generation could not satisfy the requested character classes');
  }
  global.XsociumPassword = Object.freeze({generatePassword, MIN_LENGTH, MAX_LENGTH, LOWER, UPPER, LETTERS, DIGITS, SYMBOLS});
})(typeof window === 'undefined' ? globalThis : window);
