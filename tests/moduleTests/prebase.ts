import * as QUnit from 'qunit';
import * as music21 from '../../src/main';

const { test } = QUnit;

export default function tests() {
    test('music21.prebase.ProtoM21Object.classes', assert => {
        const n = new music21.note.Note();
        assert.deepEqual(n.classes, [
            'Note',
            'NotRest',
            'GeneralNote',
            'Music21Object',
            'ProtoM21Object',
            'object',
        ]);
    });
    test('music21.prebase.ProtoM21Object.isClassOrSubclass', assert => {
        const n = new music21.note.Note();
        assert.ok(n.isClassOrSubclass('Note'));
        assert.ok(n.isClassOrSubclass('GeneralNote'));
        assert.ok(n.isClassOrSubclass('music21.note.Note'));
        assert.ok(n.isClassOrSubclass(music21.note.Note));
        assert.ok(n.isClassOrSubclass([music21.note.Rest, music21.note.Note]));
        assert.notOk(n.isClassOrSubclass('Rest'));
    });
    test('music21.prebase.ProtoM21Object.classSet', assert => {
        const n = new music21.note.Note();
        assert.ok(n.classSet.has('Note'));
        assert.ok(n.classSet.has('GeneralNote'));
        assert.ok(n.classSet.has('music21.note.GeneralNote'));
        assert.ok(n.classSet.has(music21.note.GeneralNote));
        assert.notOk(n.classSet.has('Rest'));
    });

    test('music21.prebase.ProtoM21Object.clone', assert => {
        const d = new music21.duration.Duration('half');
        d.dots = 2;
        const d2 = d.clone();
        assert.equal(d.quarterLength, d2.quarterLength, 'Prebase duration cloned');

        const n = new music21.note.Note('D4');
        const n2 = n.clone();
        n.pitch.octave = 5;
        assert.equal(
            n2.pitch.octave,
            4,
            'Deep Note clone retains separate pitch objects.'
        );
        const n3 = n.clone(false);
        n.pitch.octave = 6;
        assert.equal(
            n3.pitch.octave,
            6,
            'Shallow Note clone shares a pitch object.'
        );
    });

    test('music21.prebase.ProtoM21Object.eq compares values', assert => {
        const note = (name: string, ql: number = 1) => {
            const n = new music21.note.Note(name);
            n.duration.quarterLength = ql;
            return n;
        };
        const make: [string, () => any, () => any][] = [
            ['Duration',
                () => new music21.duration.Duration(1.5),
                () => new music21.duration.Duration(1)],
            ['Interval',
                () => new music21.interval.Interval('P5'),
                () => new music21.interval.Interval('d5')],
            ['descending',
                () => new music21.interval.Interval('-P5'),
                () => new music21.interval.Interval('P5')],
            ['Note', () => note('C4'), () => note('C#4')],
            ['length', () => note('C4'), () => note('C4', 2)],
            ['Chord',
                () => new music21.chord.Chord('C4 E4 G4'),
                () => new music21.chord.Chord('C4 E-4 G4')],
            ['Key', () => new music21.key.Key('C'), () => new music21.key.Key('a')],
            ['KeySignature',
                () => new music21.key.KeySignature(2),
                () => new music21.key.KeySignature(-2)],
            ['TimeSignature',
                () => new music21.meter.TimeSignature('6/8'),
                () => new music21.meter.TimeSignature('3/4')],
            ['Dynamic', () => new music21.dynamics.Dynamic('f'), () => new music21.dynamics.Dynamic('p')],
            ['MetronomeMark',
                () => new music21.tempo.MetronomeMark({number: 60}),
                () => new music21.tempo.MetronomeMark({number: 90})],
            ['Clef', () => new music21.clef.TrebleClef(), () => new music21.clef.BassClef()],
            ['Barline',
                () => new music21.bar.Barline('double'),
                () => new music21.bar.Barline('final')],
            ['Tie', () => new music21.tie.Tie('start'), () => new music21.tie.Tie('stop')],
            ['Ornament', () => new music21.expressions.Trill(), () => new music21.expressions.Turn()],
            ['Articulation',
                () => new music21.articulations.Staccato(),
                () => new music21.articulations.Tenuto()],
            ['Scale', () => new music21.scale.MajorScale('C'), () => new music21.scale.MajorScale('G')],
            ['RomanNumeral',
                () => new music21.roman.RomanNumeral('V7', 'C'),
                () => new music21.roman.RomanNumeral('V7', 'G')],
        ];
        for (const [name, one, other] of make) {
            assert.ok(one().eq(one()), `${name}: same values`);
            assert.notOk(one().eq(other()), `${name}: other values`);
            assert.notOk(one().eq(undefined), `${name}: nothing`);
        }

        const inverted = new music21.chord.Chord('G4 C4 E4');
        assert.ok(inverted.eq(new music21.chord.Chord('C4 E4 G4')), 'pitches in any order');

        const s = new music21.stream.Stream();
        assert.ok(s.eq(s));
        assert.notOk(s.eq(new music21.stream.Stream()), 'a Stream is equal only to itself');
    });
}
