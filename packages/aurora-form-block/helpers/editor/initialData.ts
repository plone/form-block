import { emptySchema, type FormBlockData } from '@plone/form-block';
import { translate } from '../shared/i18n';
import { getOptions } from '../shared/options';

/** The settings of a new form: the defaults that the sidebar shows. */
export const getInitialData = (): FormBlockData => {
  const { defaultSender, defaultSenderName } = getOptions();
  return {
    schema: emptySchema(),
    submit_label: translate('formBlock.settings.submit'),
    cancel_label: translate('formBlock.settings.cancel'),
    success: translate('formBlock.settings.success_default'),
    thankyou: '${formfields}',
    sender: defaultSender,
    sender_name: defaultSenderName,
    data_wipe: -1,
  };
};
