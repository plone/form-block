# Change log

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->
## 1.0.0b1 (2026-12-28)

### plone.formblock


#### Breaking

- Removed the `plone.formblock:initial` profile. The example content is now in the demo project of the repository, with a profile for Volto and one for Plone Aurora. @ericof [#33](https://github.com/plone/form-block/issues/33)


#### Feature

- Support the forms that Plone Aurora stores, in the Plate document of a page. @ericof [#35](https://github.com/plone/form-block/issues/35)


#### Bugfix

- The CSV export has only the answers of the form it was asked for, when a page has more than one. @ericof 


#### Internal

- Publish the package with trusted publishing. @ericof [#34](https://github.com/plone/form-block/issues/34)
- Develop and test with Plone 6.2.4. @ericof 


#### Documentation

- Rewrote the README, and moved the details to the documentation of the project. @ericof [#33](https://github.com/plone/form-block/issues/33)

### @plone/volto-form-block


#### Breaking

- Moved the logic of the form to the new package `@plone/form-block`. The modules `helpers/date`, `helpers/datatable`, `helpers/storage` and `helpers/variables` are gone: import from `@plone/form-block` or `@plone/form-block/editor`. The function `stripRequiredProperty` is gone too. @ericof [#35](https://github.com/plone/form-block/issues/35)


#### Feature

- Load the edit component of the form block, with the form builder and the stored answers, only when someone edits a page. @ericof 


#### Bugfix

- Fixed the form view overwriting the saved drafts of all other form blocks after a successful submit: the draft and the error map each stay under their own `localStorage` key. [#31](https://github.com/plone/form-block/issues/31)
- Keep a wide table of stored answers inside the block, instead of under the sidebar. @ericof 
- Keep the choices of an unfinished form in a group of checkboxes that has a default value. @ericof 
- Registered the widget of the invisible hCaptcha. @ericof 
- Send the honeypot field with the answers, so the backend can refuse the ones of bots. @ericof 
- Submit times with two digits for the hour, such as `09:30`. @ericof 


#### Internal

- Publish the package with trusted publishing. @ericof [#34](https://github.com/plone/form-block/issues/34)
- Develop and test with Volto 19.9.0. @ericof 


#### Documentation

- Rewrote the README, and moved the details to the documentation of the project. @ericof [#33](https://github.com/plone/form-block/issues/33)


#### Tests

- Added acceptance tests with Playwright, which replace the ones with Cypress. @ericof [#33](https://github.com/plone/form-block/issues/33)

### @plone/aurora-form-block


#### Feature

- Added the form block to Plone Aurora: a form builder on the page, the settings in the sidebar, the published form, the stored answers, and the captcha providers of `plone.formblock`. @ericof [#35](https://github.com/plone/form-block/issues/35)


#### Internal

- Develop and test with Plone Aurora 1.0.0-alpha.39. @ericof

### @plone/form-block


#### Feature

- Added the package, with the logic that the Volto and Plone Aurora add-ons share. The code for editors has its own entries, `@plone/form-block/editor` and `@plone/form-block/settings`, so visitors do not download it. @ericof [#35](https://github.com/plone/form-block/issues/35)

### Project


#### Breaking

- The images of the frontend are now `form-block-volto` and `form-block-aurora`, instead of `form-block-frontend`. @ericof [#33](https://github.com/plone/form-block/issues/33)


#### Feature

- The local Docker stack runs Volto, Plone Aurora, or both, with Traefik 3. Set the hostname and the release with `STACK_BASE_HOSTNAME` and `STACK_VERSION`. @ericof 


#### Internal

- Moved the packages to `packages/`, and the apps that develop them to `backend/`, `volto/` and `aurora/`, the structure of repoplone 2.x. @ericof [#33](https://github.com/plone/form-block/issues/33)
- Release the packages with trusted publishing, on PyPI and npm. @ericof [#34](https://github.com/plone/form-block/issues/34)
- Named the sections of the changelog after the packages. @ericof 


#### Documentation

- Added the documentation of the project, with tutorials, how-to guides, reference and concepts, published with the Storybook at https://plone.github.io/form-block/. @ericof [#33](https://github.com/plone/form-block/issues/33)
## 1.0.0a5 (2026-12-23)

### plone.formblock


#### Breaking changes:

- Confirmation emails include the submitted values only if the visitor verified the address. @ericof 


#### Bug fixes:

- Fixed the codes that verify an email address, and accept a code as ``otp`` when a form is submitted. @ericof 
- Improved the handling of submitted values in emails and in the CSV export. @ericof 
- Support current versions of ``pyotp`` for the codes that verify an email address. @ericof

### @plone/volto-form-block

#### Bugfix

- Improved the display of submitted values in the thank you message. @ericof

### Project

No significant changes.
## 1.0.0a4 (2026-11-12)

### plone.formblock


#### New features:

- Updated Spanish translation for the backend add-on. @macagua [#25](https://github.com/plone/form-block/issues/25)


#### Bug fixes:

- Fix error about missing `z3c.jbot` dependency. @davisagli [#23](https://github.com/plone/form-block/issues/23)



### @plone/volto-form-block

#### Feature

- Updated Spanish translation for the frontend add-on. @macagua [#26](https://github.com/plone/form-block/issues/26)
- Added the block documentation and schema of the form block for the `@blocks-schema` endpoint of Volto 19.6 or later. The settings schema no longer depends on the block's own values, so the endpoint can build it outside the editor. @ericof [#29](https://github.com/plone/form-block/issues/29)



### Project

No significant changes.




## 1.0.0a3 (2026-07-07)

### plone.formblock


#### New features:

- Added forwarding of request HTTP headers configured on the form block (``httpHeaders``, one header name per line) into the administration email. @ericof [#21](https://github.com/plone/form-block/issues/21)


#### Bug fixes:

- Fixed the form email processor ignoring the block's configured settings: the selected mail template, admin info, mail header/footer and sender/recipient addresses are now honored when a form is submitted. @ericof [#19](https://github.com/plone/form-block/issues/19)


#### Internal:

- Moved the mail templates setting to a ``JSONField`` (``schemaform.mail_templates_json``), deprecating ``schemaform.mail_templates``, with an upgrade step that migrates existing templates. @ericof [#19](https://github.com/plone/form-block/issues/19)


#### Tests

- Added a dedicated GenericSetup testing profile to configure mail and captcha settings for the test suite. @ericof 



### @plone/volto-form-block

#### Feature

- Added an HTTP Headers field to the form block configuration, letting editors list request headers (one per line) to forward into the administration email. @ericof [#21](https://github.com/plone/form-block/issues/21)

#### Bugfix

- Fixed the thank-you message help text so the ${field_id} and ${formfields} variable hints render correctly instead of being dropped by the i18n formatter. @ericof 



### Project

No significant changes.




## 1.0.0a2 (2026-06-18)

### plone.formblock


#### Bug fixes:

- Cast `minLength` / `maxLength` to integers before validating submissions, so string-valued length constraints no longer break form validation. @ericof 


#### Internal:

- Rename internal package to plone.formblock @ericof [#7](https://github.com/plone/form-block/issues/7)
- Rewrite all backend tests @ericof [#8](https://github.com/plone/form-block/issues/8)
- Added `Products.PrintingMailHost` to the development environment to print outgoing emails to the log. @ericof [#11](https://github.com/plone/form-block/issues/11)
- Added example content with pages using form blocks, plus default captcha and mail configuration, to the `initial` profile. @ericof [#12](https://github.com/plone/form-block/issues/12)
- Refactored `EmailFormProcessor`, extracting reusable e-mail helpers (`create_message`, `is_mailhost_configured`, `substitute_variables`) and splitting the admin and confirmation message building. @ericof [#13](https://github.com/plone/form-block/issues/13)
- Refactored the captcha providers onto a shared `ExternalCaptchaSupport` base class, added reCAPTCHA v3 support (via `recaptcha.net` and a configurable score threshold), and standardized the serialized `provider` key across providers. @ericof [#14](https://github.com/plone/form-block/issues/14)
- Refactored the form data store: extracted the schema-field and record builders into `utils/datamanager.py` with type hints and `TypedDict` definitions, and added a `total_records_in_block` helper. @ericof [#16](https://github.com/plone/form-block/issues/16)
- Moved the captcha-provider and mail-template vocabularies into a dedicated `vocabularies` package, with tests. @ericof 
- Removed the redundant legacy `FormSerializer` block serializer, now fully superseded by `SchemaFormBlockSerializer`. @ericof 
- Updated the i18n message catalogs. @ericof 


#### Documentation:

- Update README.md file. @ericof 



### @plone/volto-form-block

#### Feature

- Added a data view to the form block editor to see the number of stored submissions, export them to CSV, and clear them. @ericof [#16](https://github.com/plone/form-block/issues/16)

#### Bugfix

- Fix Honeypot widget. @ericof 
- Fix NoRobots widget. @ericof 
- Fix the Google reCAPTCHA v3 widget to mint a fresh token on submit (instead of pinning the initial, undefined one) and load the script from `recaptcha.net`. @ericof 

#### Internal

- Rewrote the `volto-form-block` frontend in TypeScript (widgets, wrappers, blocks, actions, reducers, helpers and configuration). @ericof [#10](https://github.com/plone/form-block/issues/10)
- Replaced `moment` with the native `Intl.DateTimeFormat` API for date and time formatting in the form view. @ericof 
- Update Volto to 19.1.4. @ericof 
- Updated the i18n message catalogs. @ericof 

#### Documentation

- Added Storybook stories for the DataTable, ThankYou, and captcha widget components. @ericof 
- Update README.md file. @ericof 



### Project


#### Internal

- Reorganize repository according to the latest changes in cookieplone-templates. @ericof [#6](https://github.com/plone/form-block/pull/6)
- Update storybook deployment. @ericof 


#### Documentation

- Update README.md file. @ericof 




## 1.0.0-alpha.1 (2026-03-04)

### @plone/volto-form-block
#### Internal

- Pending backports from the feature branches. @robgietema

## 1.0.0-alpha.0 (2025-11-14)

### @plone/volto-form-block
#### Internal

- Move to the new setup @sneridagh [#109](https://github.com/plone/form-block/issue/109)
