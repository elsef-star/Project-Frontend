export const OPEN_GROUP_ENQUIRY_EVENT = 'caspian:open-group-enquiry'

export function openGroupEnquiry() {
  window.dispatchEvent(new Event(OPEN_GROUP_ENQUIRY_EVENT))
}
