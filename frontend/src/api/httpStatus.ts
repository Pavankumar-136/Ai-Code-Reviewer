type StatusDetails = { title: string; description: string }

const messages: Record<number, StatusDetails> = {
  400: { title: 'Bad request', description: 'The request could not be understood. Check your input and try again.' },
  401: { title: 'Sign-in required', description: 'Your request needs a valid session. Please sign in and try again.' },
  402: { title: 'Payment required', description: 'The service requires payment before it can complete this request.' },
  403: { title: 'Access denied', description: 'You do not have permission to view this page.' },
  404: { title: 'Page not found', description: 'The page or review you requested could not be found.' },
  405: { title: 'Method not allowed', description: 'This action is not available for the requested resource.' },
  406: { title: 'Not acceptable', description: 'The service cannot return a response in the requested format.' },
  407: { title: 'Proxy authentication required', description: 'A network proxy requires authentication before continuing.' },
  408: { title: 'Request timed out', description: 'The server timed out waiting for the request. Please try again.' },
  409: { title: 'Request conflict', description: 'The request conflicts with the current state of the resource.' },
  410: { title: 'Resource gone', description: 'This resource is no longer available.' },
  411: { title: 'Length required', description: 'The server needs the request length before continuing.' },
  412: { title: 'Precondition failed', description: 'A condition of the request was not met. Refresh the page and try again.' },
  413: { title: 'Request too large', description: 'The submitted content exceeds the server limit.' },
  414: { title: 'Address too long', description: 'The requested address is longer than the server accepts.' },
  415: { title: 'Unsupported media type', description: 'The server does not accept the format of the submitted content.' },
  416: { title: 'Range not satisfiable', description: 'The requested portion of the resource is unavailable.' },
  417: { title: 'Expectation failed', description: 'The server could not meet a requirement in the request.' },
  418: { title: 'Request cannot be fulfilled', description: 'The server declined this request.' },
  421: { title: 'Misdirected request', description: 'The request reached a server that cannot handle it.' },
  422: { title: 'Invalid content', description: 'The server could not process the submitted content. Check your input.' },
  423: { title: 'Resource locked', description: 'This resource is currently locked.' },
  424: { title: 'Failed dependency', description: 'A required operation failed, so this request could not continue.' },
  425: { title: 'Request too early', description: 'The server is not ready to process this request. Please try again.' },
  426: { title: 'Upgrade required', description: 'The server requires a different protocol version.' },
  428: { title: 'Precondition required', description: 'The request is missing a condition required by the server.' },
  429: { title: 'Too many requests', description: 'Please wait a moment before trying again.' },
  431: { title: 'Request headers too large', description: 'The request headers exceed the server limit.' },
  451: { title: 'Unavailable for legal reasons', description: 'This resource is unavailable due to a legal restriction.' },
  500: { title: 'Something went wrong', description: 'The server could not complete your request. Please try again.' },
  501: { title: 'Not implemented', description: 'The server does not support this operation.' },
  502: { title: 'Bad gateway', description: 'The server received an unexpected response. Please try again shortly.' },
  503: { title: 'Service unavailable', description: 'The service is temporarily unavailable. Please try again later.' },
  504: { title: 'Gateway timeout', description: 'An upstream service took too long to respond. Please try again.' },
  505: { title: 'HTTP version not supported', description: 'The server does not support the requested HTTP version.' },
  506: { title: 'Content negotiation error', description: 'The server could not select a response representation.' },
  507: { title: 'Insufficient storage', description: 'The server has insufficient storage to complete the request.' },
  508: { title: 'Loop detected', description: 'The server detected a loop while processing the request.' },
  510: { title: 'Further extensions required', description: 'The server needs an additional extension to complete the request.' },
  511: { title: 'Network authentication required', description: 'The network requires authentication before continuing.' },
}

export function isDisplayableStatus(status: number) {
  return Number.isInteger(status) && status >= 400 && status <= 599
}

export function getStatusDetails(status: number): StatusDetails {
  return messages[status] ?? (status < 500
    ? { title: 'Request error', description: 'The server could not process this request.' }
    : { title: 'Server error', description: 'The server could not complete the request. Please try again later.' })
}
