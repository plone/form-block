/**
 * Schema helper.
 * @module helpers/schema
 */
import type { ComponentType } from 'react';
import config from '@plone/volto/registry';

/**
 * The component that draws a field, from the `innerWidgets` of the block's
 * configuration. A name that is not configured gives a component that says so
 * when it is rendered.
 */
export function getInnerWidget(widgetName: string): ComponentType<any> {
  const widget =
    config.blocks.blocksConfig.schemaForm?.innerWidgets?.[widgetName];
  if (widget) return widget;
  return function MissingInnerWidget() {
    throw new Error(
      `The schemaForm block has no "${widgetName}" in its "innerWidgets".`,
    );
  };
}
