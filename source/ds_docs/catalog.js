/* Which Figma component sets show up where. Set data itself is generated into figma/<id>.json by the dsTree export
   (see README in this folder) and inlined by build_ds_docs.py as window.DS_FIGMA. */
window.DS_FAMILIES = [
  {
    id: 'tabs', name: 'Tabs', group: 'Navigation',
    desc: 'Every tab style in the file: rounded (pill) tabs in two sizes, underline tabs, capsule segmented tabs, the left navigation rail, page tabs and the older settings tabs.',
    sets: [
      ['367:6078', 'Rounded tab · large', 'radius/6, bg/tab-active when active'],
      ['419:14480', 'Rounded tab · small', 'radius/4, bg/tab-active when active'],
      ['419:14547', 'Rounded tab · large · inverse', 'bg/inverse when active. Inactive label uses text/inverse, so it is almost invisible on a dark canvas'],
      ['419:14568', 'Rounded tab · small · inverse', 'bg/inverse when active'],
      ['289:33292', 'Underline tab', '2px bottom border: bg/inverse in dark, border/focus in light'],
      ['419:14444', 'Capsule tabs', 'Segmented control, 2 to 5 items'],
      ['399:12911', 'Capsule tabs · full width', 'Two items stretched to the container'],
      ['393:10102', 'Navigation tabs', 'Left rail items with icon + label'],
      ['8495:144068', 'Page tabs', 'From the archive section'],
      ['861:34355', 'Settings tabs', 'Older settings sidebar items (iconsax icons)']
    ]
  },
  {
    id: 'breadcrumbs', name: 'Breadcrumbs', group: 'Navigation',
    desc: 'Breadcrumb items (text and icon, default / hover / current), the separator, and assembled trails of 2 to 4 levels.',
    sets: [['11020:357514', 'Breadcrumb item'], ['11020:357515', 'Separator'], ['11020:357574', 'Breadcrumbs']]
  },
  {
    id: 'chips', name: 'Chips', group: 'Data display',
    desc: 'Status and tag chips. Six colours, four leading options (none, dot, icon, avatar) and three states.',
    sets: [['5599:116500', 'Chips']]
  },
  {
    id: 'avatar', name: 'Avatar', group: 'Data display',
    desc: 'Six sizes from 16 to 48, circle or rounded, with content (people, AWS services, companies), initials or brand initials.',
    sets: [['11004:159429', 'Avatar']]
  },
  {
    id: 'icon-buttons', name: 'Icon buttons', group: 'Actions',
    desc: 'Icon-only buttons: three sizes, ghost / outlined / filled, five states. Plus the older close, back and expand controls.',
    sets: [['11003:96385', 'Icon button'], ['289:30822', 'Close (cancel)', 'Older control with dark / light mode variants'], ['289:30855', 'Back (chevron-back)'], ['353:293659', 'Expand (add / minus)'], ['11003:157359', 'Kbd']]
  },
  {
    id: 'control-items', name: 'Labelled controls', group: 'Selection',
    desc: 'Checkbox, radio and toggle with a label, and the field label used above inputs.',
    sets: [['11003:157337', 'Checkbox item'], ['11003:157345', 'Radio item'], ['11003:157352', 'Toggle item'], ['11003:157929', 'Input label']]
  },
  {
    id: 'menus', name: 'Menus', group: 'Menus & popovers',
    desc: 'Menu items (default, destructive, hover, disabled), dividers, section labels, the profile header and the popover shell, plus the assembled action menus.',
    sets: [
      ['11004:167179', 'Menu item'], ['11004:167180', 'Divider'], ['11004:167182', 'Section label'], ['11004:167184', 'Profile header'], ['11004:167193', 'Popover'],
      ['11004:167244', 'Example · Instance actions'], ['11004:167357', 'Example · Workload actions'], ['11004:167470', 'Example · Deployment'],
      ['11004:167552', 'Example · Account'], ['11004:167666', 'Example · All options'], ['11109:187052', 'Example · Share'], ['11004:167811', 'Example · Instance actions · Light']
    ]
  },
  {
    id: 'filters', name: 'Filters', group: 'Menus & popovers',
    desc: 'Filter options with checkbox or radio, groups, categories and the three filter popovers.',
    sets: [['11004:168069', 'Filter option'], ['11004:168070', 'Filter group'], ['11004:168122', 'Filter category'], ['11004:168670', 'Filter popover']]
  },
  {
    id: 'date-picker', name: 'Date picker', group: 'Menus & popovers',
    desc: 'Calendar day states (today, selected, range, outside, disabled), weekday labels, the calendar and the date popover.',
    sets: [['11004:170389', 'Calendar day'], ['11004:170390', 'Weekday'], ['11004:170392', 'Calendar'], ['11004:170911', 'Date popover']]
  },
  {
    id: 'table-atoms', name: 'Table atoms', group: 'Tables',
    desc: 'The small parts tables are built from: meta, sort indicator, expand toggle, drag handle, separator, indent, tree guides and tree checkbox.',
    sets: [['11003:96445', 'Meta'], ['11003:96455', 'Sort indicator'], ['11003:96462', 'Expand toggle'], ['11003:96463', 'Drag handle'], ['11003:96471', 'Separator'], ['11003:96472', 'Indent'], ['11003:103778', 'Tree guide'], ['11003:103788', 'Tree checkbox']]
  },
  {
    id: 'table-cells', name: 'Table cells', group: 'Tables',
    desc: 'Body cells (25 types) and header cells (text, checkbox, empty, tree; left / right / centre; sortable).',
    sets: [['11003:96610', 'Cell'], ['11003:96677', 'Header cell']]
  },
  {
    id: 'table-structure', name: 'Table structure', group: 'Tables',
    desc: 'Rows in five states, header row, footer with pagination, empty state and the assembled table.',
    sets: [['11003:96682', 'Row'], ['11003:96920', 'Header row'], ['11003:96953', 'Footer'], ['11003:96970', 'Empty state'], ['11003:96983', 'Table']]
  },
  {
    id: 'table-examples', name: 'Table examples', group: 'Tables',
    desc: 'Real tables from the product built with the parts above: totems, members, billing seats, teams tree, loading and empty.',
    sets: [['11003:98566', 'Totems · compact'], ['11003:99672', 'Members · comfortable'], ['11003:100508', 'Billing seats · light'], ['11003:101778', 'Teams tree'], ['11003:102788', 'Loading'], ['11003:103382', 'Empty'], ['11003:103927', 'Totems tree · expanded']]
  },
  {
    id: 'chat-messages', name: 'Chat messages', group: 'Chat',
    desc: 'Chat header, banners, every message state (editing, selected, streaming, transcribing, voice, thinking…) and the access request card.',
    sets: [['11047:186532', 'Chat header'], ['11047:186541', 'Banner'], ['11047:186569', 'Message'], ['11047:186614', 'Access request']]
  },
  {
    id: 'chat-composer', name: 'Composer and voice', group: 'Chat',
    desc: 'Text composer (AI / person; default, focused, typing, error) and every voice state: listening, hearing, muted, thinking, speaking. Plus voice buttons, mic control, mic menu and attachments.',
    sets: [['11047:186861', 'Composer'], ['11084:184003', 'Voice composer'], ['11084:183679', 'Voice button'], ['11084:183703', 'Mic control'], ['11084:183721', 'Mic menu'], ['11084:183720', 'Attachment']]
  },
  {
    id: 'chat-share', name: 'Sharing', group: 'Chat',
    desc: 'Member row and the share panel.',
    sets: [['11047:186871', 'Member row'], ['11047:186949', 'Share panel']]
  },
  {
    id: 'chat-flow', name: 'Voice mode flow', group: 'Chat',
    desc: 'The six-step voice flow as designed, and the voice mode spec sheet. These are reference screens, not components.',
    sets: [['11084:184541', '1 · Text chat'], ['11084:184088', '2 · Listening'], ['11084:184158', '3 · You talk'], ['11084:184235', '4 · Syntroper talks'], ['11084:184308', '5 · You cut in'], ['11084:184603', '6 · Switch microphone'], ['11084:184393', 'Specs · Voice mode']]
  }
];
