import React from 'react';
import { PropertiesIcon } from '@plone/icons';
import SchemaFormBlockView from './SchemaFormBlockView';
import { SchemaFormBlockSchema } from './schema';

const SchemaFormBlock = {
  id: 'schemaForm',
  title: 'Form',
  category: 'common',
  view: SchemaFormBlockView,
  edit: React.lazy(() => import('./SchemaFormBlockEdit')),
  blockSchema: SchemaFormBlockSchema,
  icon: PropertiesIcon,
};

export default SchemaFormBlock;
