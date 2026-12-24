import React from 'react';
import { Message } from 'semantic-ui-react';
import { substituteVariables } from '@plone/volto-form-block/helpers/variables';

interface ThankYouProps {
  data: Record<string, any>;
  formfields: string;
  submittedData: Record<string, any>;
}
const ThankYou: React.FC<ThankYouProps> = (props) => {
  const { data, formfields, submittedData } = props;

  const thankyou = substituteVariables(data.thankyou, submittedData, {
    formfields,
  });

  return (
    <div className="submitted">
      <Message positive>
        <p>{data.success}</p>
      </Message>
      <p
        className="thankyou"
        dangerouslySetInnerHTML={{
          __html: thankyou,
        }}
      />
    </div>
  );
};

export default ThankYou;
