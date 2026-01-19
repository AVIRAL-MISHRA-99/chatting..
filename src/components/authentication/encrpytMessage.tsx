import CryptoJS from "crypto-js";

const SECRET_KEY = "G7v!9dF#2kLm$8Xq@4tBz%6HpNw*1QsR";

export const encryptMessage = (msg: string) => {
  return CryptoJS.AES.encrypt(msg, SECRET_KEY).toString();
};

export const decryptMessage = (ciphertext: string) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};
