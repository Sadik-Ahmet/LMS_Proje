const { js2xml } = require('xml-js');

// Mock data
const startUrl = 'http://localhost:3000/exam/123/start';

const dictElements = [];

const configElements = [
    { key: 'originatorVersion', type: 'string', value: 'SEB_Win_3.7.0' },
    { key: 'startURL', type: 'string', value: startUrl },
    { key: 'sendBrowserExamKey', type: 'boolean', value: true },
    { key: 'showTaskBar', type: 'boolean', value: false },
    { key: 'showReloadButton', type: 'boolean', value: true },
    { key: 'showTime', type: 'boolean', value: true },
    { key: 'quitURL', type: 'string', value: `${startUrl}/finish` },
    { key: 'browserViewMode', type: 'integer', value: 1 }
];

for (const el of configElements) {
    dictElements.push({
        type: 'element',
        name: 'key',
        elements: [{ type: 'text', text: el.key }]
    });

    if (el.type === 'string') {
        dictElements.push({
            type: 'element',
            name: 'string',
            elements: [{ type: 'text', text: String(el.value) }]
        });
    } else if (el.type === 'integer') {
        dictElements.push({
            type: 'element',
            name: 'integer',
            elements: [{ type: 'text', text: String(el.value) }]
        });
    } else if (el.type === 'boolean') {
        dictElements.push({
            type: 'element',
            name: el.value ? 'true' : 'false'
        });
    }
}

const finalObj = {
    declaration: { attributes: { version: '1.0', encoding: 'UTF-8' } },
    elements: [
        {
            type: 'doctype',
            doctype: 'plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"'
        },
        {
            type: 'element',
            name: 'plist',
            attributes: { version: '1.0' },
            elements: [
                {
                    type: 'element',
                    name: 'dict',
                    elements: dictElements
                }
            ]
        }
    ]
};

const xml = js2xml(finalObj, { compact: false, spaces: 4 });
console.log(xml);
