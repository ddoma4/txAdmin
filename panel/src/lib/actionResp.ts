import { txToast } from "@/components/TxToaster";

/** The response of the routes that are older than the panel. Their messages can have simple html in them. */
export type ActionResp = {
    success?: boolean;
    refresh?: boolean;
    type?: string;
    message?: string;
    markdown?: boolean;
    error?: string;
}

export const htmlToText = (html: string) => html.replace(/<br\s*\/?>\s*/gi, '\n').replace(/<\/?\w[^>]*>/g, '');

/** Shows the result in a toast and returns if the action worked */
export const toastActionResp = (data: ActionResp, toastId?: string, successMsg = 'Saved.') => {
    const isSuccess = data.success === true || data.type === 'success' || data.type === 'warning';
    const text = data.error ?? data.message;
    const msg = text ? htmlToText(text) : (isSuccess ? successMsg : 'Unknown error.');
    const type = !isSuccess ? 'error' : data.type === 'warning' ? 'warning' : 'success';
    txToast[type]({ msg, md: data.markdown }, { id: toastId });
    return isSuccess;
}
