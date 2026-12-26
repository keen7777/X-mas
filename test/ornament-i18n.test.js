import test from 'node:test';
import assert from 'node:assert/strict';
import { ORNAMENT_ANCHORS, projectOrnament } from '../src/scene/ornaments.js';
import { TRANSLATIONS, normalizeLanguage } from '../src/config/i18n.js';
import { LETTERS } from '../src/config/letters.js';
const frame={rotation:0,scale:1,w:1366,h:900,z:22,focal:900/(2*Math.tan(42*Math.PI/360)),offsetX:.92,offsetY:.1,alpha:1,mode:'tree'};
test('the envelope anchors sit at distinct cone heights and rotate into and out of view', () => {

    const count = ORNAMENT_ANCHORS.length;

    assert.ok(count > 0, 'No envelope anchors defined');

    assert.equal(
        new Set(ORNAMENT_ANCHORS.map(a => a.y)).size,
        count,
        'Envelope anchors should have distinct heights'
    );

    for (const a of ORNAMENT_ANCHORS) {

        const t = (a.y + 5) / 10.6;

        assert.ok(
            Math.abs(
                Math.hypot(a.x, a.z) - 4.05 * (1 - t) * .95
            ) < 1e-8,
            'Envelope anchor is not on the cone surface'
        );

        const front = projectOrnament(a, {
            ...frame,
            rotation: -a.angle
        });

        const back = projectOrnament(a, {
            ...frame,
            rotation: Math.PI - a.angle
        });

        assert.ok(
            front.visible &&
            front.interactive &&
            front.opacity > .95,
            'Front-facing envelope should be visible'
        );

        assert.ok(
            !back.visible &&
            !back.interactive &&
            back.opacity === 0,
            'Back-facing envelope should be hidden'
        );
    }

    for (let i = 0; i < 360; i += 3) {
        assert.ok(
            ORNAMENT_ANCHORS.some(a =>
                projectOrnament(a, {
                    ...frame,
                    rotation: i * Math.PI / 180
                }).interactive
            ),
            'No visible letter at rotation ' + i
        );
    }
});
test('ornaments use perspective and zoom, and are not clickable outside tree form',()=>{
  const a=ORNAMENT_ANCHORS[0];
  const front=projectOrnament(a,{...frame,rotation:-a.angle});
  const zoom=projectOrnament(a,{...frame,rotation:-a.angle,scale:1.35});
  assert.ok(zoom.width>front.width);
  assert.notEqual(zoom.y,front.y);
  assert.ok(!projectOrnament(a,{...frame,mode:'heart',alpha:0}).visible);
  assert.ok(!projectOrnament(a,{...frame,mode:'burst',alpha:.6}).interactive);
});
test('English and German contain matching keys, both localized messages, and no Chinese characters',()=>{
  assert.deepEqual(Object.keys(TRANSLATIONS.en).sort(),Object.keys(TRANSLATIONS.de).sort());
  assert.deepEqual(Object.keys(TRANSLATIONS.en.modes),Object.keys(TRANSLATIONS.de.modes));
  for(const mode of Object.keys(TRANSLATIONS.en.modes)){assert.deepEqual(Object.keys(TRANSLATIONS.en.modes[mode]),Object.keys(TRANSLATIONS.de.modes[mode]));}
  assert.equal(LETTERS.length,ORNAMENT_ANCHORS.length);
  for(const letter of LETTERS){
    assert.deepEqual(Object.keys(letter.en),Object.keys(letter.de));
    assert.notEqual(letter.en.message,letter.de.message);
    for(const l of Object.values(letter))assert.ok(Object.values(l).every(v=>typeof v==='string'&&v.length>0));
  }
  assert.ok(!/[\u3400-\u9fff]/u.test(JSON.stringify([TRANSLATIONS,LETTERS])));
  assert.equal(normalizeLanguage('fr'),'en');assert.equal(normalizeLanguage('de'),'de');
});
