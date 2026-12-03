import { NbResponse } from "./nbResponse";
import { StandardResponse as StandardApResponse } from "./standardResponse";

export class NotbankError extends Error {
  code: number;
  /** Text code sent by the Notbank API, e.g. "required_token". */
  nbCode?: string;
  /** HTTP status of the Notbank API response that failed. */
  httpStatus?: number;

  constructor(message: string, code: number, nbCode?: string, httpStatus?: number) {
    super("Notbank Error. " + message)
    this.code = code
    this.nbCode = nbCode
    this.httpStatus = httpStatus
  }

  static Factory = class Factory {
    static createFromApResponse(standardResponse: StandardApResponse): NotbankError {
      var errMsg = ""
      if (standardResponse.errorcode) {
        errMsg += `(code=${standardResponse.errorcode})`;
      }
      if (standardResponse.errormsg) {
        errMsg += " " + standardResponse.errormsg + ".";
      }
      if (standardResponse.detail) {
        errMsg += " " + standardResponse.detail + ".";
      }
      return new NotbankError(
        errMsg,
        standardResponse.errorcode || standardResponse.statusCode
      )
    }

    static createFromNbResponse(standardResponse: NbResponse, httpStatus: number): NotbankError {
      var errMsg = `(http status=${httpStatus}) `;
      if (standardResponse.status) {
        errMsg += `(status=${standardResponse.status}) `;
      }
      if (standardResponse.code) {
        errMsg += `(code=${standardResponse.code}) `;
      }
      if (standardResponse.message) {
        errMsg += standardResponse.message;
        if (!standardResponse.message.endsWith(".")) {
          errMsg += ".";
        }
      }
      if (standardResponse.detail) {
        errMsg += " " + standardResponse.detail
        if (!standardResponse.detail.endsWith(".")) {
          errMsg += ".";
        }
      }
      // the api sends text codes; a numeric one is kept as text
      const nbCode = standardResponse.code == null ? undefined : String(standardResponse.code)
      return new NotbankError(errMsg, -1, nbCode, httpStatus)
    }
  }
}
