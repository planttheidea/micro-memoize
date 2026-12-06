import { deepEqual } from 'fast-equals';
import { describe, expect, test, vi } from 'vitest';
import { memoize } from '../src/index.js';

const has = (object: any, property: string) => Object.prototype.hasOwnProperty.call(object, property);

test('will return the memoized function', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };

  const memoized = memoize(fn);

  expect(memoized.cache.size).toBe(0);
  expect(memoized.cache.snapshot).toEqual({
    entries: [],
    keys: [],
    size: 0,
    values: [],
  });

  expect(memoized.isMemoized).toEqual(true);

  expect(memoized.options).toEqual({});

  new Array(1000).fill('z').forEach(() => {
    const result = memoized('one', 'two');

    expect(result).toEqual({
      one: 'one',
      two: 'two',
    });
  });

  expect(callCount).toEqual(1);

  expect(memoized.cache.size).toBe(1);
  expect(memoized.cache.snapshot).toEqual({
    entries: [[['one', 'two'], { one: 'one', two: 'two' }]],
    keys: [['one', 'two']],
    size: 1,
    values: [{ one: 'one', two: 'two' }],
  });
});

test('will return the memoized function that handles variable keys', () => {
  let callCount = 0;

  const fn = (one: any, two?: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };

  const memoized = memoize(fn);

  expect(memoized.cache.snapshot.entries).toEqual([]);

  expect(memoized.isMemoized).toEqual(true);

  expect(memoized.options).toEqual({});

  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });
  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });
  expect(memoized('one')).toEqual({
    one: 'one',
    two: undefined,
  });
  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });
  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });

  expect(callCount).toEqual(3);

  expect(memoized.cache.snapshot.entries).toEqual([[['one', 'two'], { one: 'one', two: 'two' }]]);
});

test('will return the memoized function that can have multiple cached key => value pairs', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };
  const maxSize = 10;

  const memoized = memoize(fn, { maxSize });

  expect(memoized.cache.snapshot.entries).toEqual([]);

  expect(memoized.isMemoized).toEqual(true);

  expect(memoized.options.maxSize).toEqual(maxSize);

  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });
  expect(memoized('two', 'three')).toEqual({
    one: 'two',
    two: 'three',
  });
  expect(memoized('three', 'four')).toEqual({
    one: 'three',
    two: 'four',
  });
  expect(memoized('four', 'five')).toEqual({
    one: 'four',
    two: 'five',
  });
  expect(memoized('two', 'three')).toEqual({
    one: 'two',
    two: 'three',
  });
  expect(memoized('three', 'four')).toEqual({
    one: 'three',
    two: 'four',
  });

  expect(callCount).toEqual(4);

  expect(memoized.cache.snapshot.entries).toEqual([
    [['three', 'four'], { one: 'three', two: 'four' }],
    [['two', 'three'], { one: 'two', two: 'three' }],
    [['four', 'five'], { one: 'four', two: 'five' }],
    [['one', 'two'], { one: 'one', two: 'two' }],
  ]);
});

test('will return the memoized function that can have multiple cached key => value pairs with cache eviction', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };
  const maxSize = 3;

  const memoized = memoize(fn, { maxSize });

  expect(memoized.cache.snapshot.entries).toEqual([]);

  expect(memoized.isMemoized).toEqual(true);

  expect(memoized.options.maxSize).toEqual(maxSize);

  expect(memoized('one', 'two')).toEqual({
    one: 'one',
    two: 'two',
  });
  expect(memoized('two', 'three')).toEqual({
    one: 'two',
    two: 'three',
  });
  expect(memoized('three', 'four')).toEqual({
    one: 'three',
    two: 'four',
  });
  expect(memoized('four', 'five')).toEqual({
    one: 'four',
    two: 'five',
  });
  expect(memoized('two', 'three')).toEqual({
    one: 'two',
    two: 'three',
  });
  expect(memoized('three', 'four')).toEqual({
    one: 'three',
    two: 'four',
  });

  expect(callCount).toEqual(4);

  expect(memoized.cache.snapshot.entries).toEqual([
    [['three', 'four'], { one: 'three', two: 'four' }],
    [['two', 'three'], { one: 'two', two: 'three' }],
    [['four', 'five'], { one: 'four', two: 'five' }],
  ]);
});

test('will return the memoized function that will use the custom isKeyItemEqual method', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };

  const memoized = memoize(fn, { isKeyItemEqual: deepEqual });

  expect(memoized.options.isKeyItemEqual).toBe(deepEqual);

  expect(memoized({ deep: { value: 'value' } }, { other: { deep: { value: 'value' } } })).toEqual({
    one: { deep: { value: 'value' } },
    two: { other: { deep: { value: 'value' } } },
  });

  expect(memoized({ deep: { value: 'value' } }, { other: { deep: { value: 'value' } } })).toEqual({
    one: { deep: { value: 'value' } },
    two: { other: { deep: { value: 'value' } } },
  });

  expect(callCount).toEqual(1);

  expect(memoized.cache.snapshot.entries).toEqual([
    [
      [{ deep: { value: 'value' } }, { other: { deep: { value: 'value' } } }],
      {
        one: { deep: { value: 'value' } },
        two: { other: { deep: { value: 'value' } } },
      },
    ],
  ]);
});

test('will return the memoized function that will use the transformKey method', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };
  const transformKey = function (args: any[]) {
    return [JSON.stringify(args)];
  };

  const memoized = memoize(fn, { transformKey });

  expect(memoized.options.transformKey).toBe(transformKey);

  const fnArg1 = () => {};
  const fnArg2 = () => {};
  const fnArg3 = () => {};

  expect(memoized({ one: 'one' }, fnArg1)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });
  expect(memoized({ one: 'one' }, fnArg2)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });
  expect(memoized({ one: 'one' }, fnArg3)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });

  expect(callCount).toEqual(1);

  expect(memoized.cache.snapshot.entries).toEqual([[['[{"one":"one"},null]'], { one: { one: 'one' }, two: fnArg1 }]]);
});

test('will return the memoized function that will use the transformKey method with a custom isKeyItemEqual', () => {
  let callCount = 0;

  const fn = (one: any, two: any) => {
    callCount++;

    return {
      one,
      two,
    };
  };
  const isKeyItemEqual = function (key1: any, key2: any) {
    return key1.args === key2.args;
  };
  const transformKey = function (args: any[]) {
    return [
      {
        args: JSON.stringify(args),
      },
    ];
  };

  const memoized = memoize(fn, {
    isKeyItemEqual,
    transformKey,
  });

  expect(memoized.options.isKeyItemEqual).toBe(isKeyItemEqual);
  expect(memoized.options.transformKey).toBe(transformKey);

  const fnArg1 = () => {};
  const fnArg2 = () => {};
  const fnArg3 = () => {};

  expect(memoized({ one: 'one' }, fnArg1)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });
  expect(memoized({ one: 'one' }, fnArg2)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });
  expect(memoized({ one: 'one' }, fnArg3)).toEqual({
    one: { one: 'one' },
    two: fnArg1,
  });

  expect(callCount).toEqual(1);

  expect(memoized.cache.snapshot.entries).toEqual([
    [[{ args: '[{"one":"one"},null]' }], { one: { one: 'one' }, two: fnArg1 }],
  ]);
});

test('will notify of resolved when async is true and resolves', async () => {
  const timeout = 200;

  const fn = (value: string) =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve(value);
      }, timeout);
    });

  const memoized = memoize(fn, { async: true });

  expect(memoized.options.async).toBe(true);

  const onUpdate = vi.fn();

  memoized.cache.on('update', onUpdate);

  const result = await memoized('foo');

  expect(result).toBe('foo');

  expect(onUpdate).toHaveBeenCalledTimes(1);
  expect(onUpdate).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo'],
    reason: 'resolved',
    type: 'update',
    value: expect.any(Promise),
  });
});

test('will notify of rejected when async is true and rejects', async () => {
  const timeout = 200;

  const error = new Error('boom');

  const fn = async (value: string) => {
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve(value);
      }, timeout);
    });

    throw error;
  };

  const memoized = memoize(fn, { async: true });

  expect(memoized.options.async).toBe(true);

  const onDelete = vi.fn();

  memoized.cache.on('delete', onDelete);

  const pending = memoized('foo');

  expect(memoized.cache.snapshot.size).toEqual(1);

  const catchSpy = vi.fn();

  await pending.catch(catchSpy);

  expect(onDelete).toHaveBeenCalledTimes(1);
  expect(onDelete).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo'],
    reason: 'rejected',
    type: 'delete',
    value: expect.any(Promise),
  });

  memoized.cache.off('delete', onDelete);

  expect(memoized.cache.o?.l.delete).toBeUndefined();
});

test('will return a memoized method that will auto-remove the key from cache if async is true and the async is rejected', async () => {
  const timeout = 200;

  const error = new Error('boom');

  const fn = async (_ignored: string) => {
    await new Promise((resolve) => {
      setTimeout(resolve, timeout);
    });

    throw error;
  };

  const memoized = memoize(fn, { async: true });

  expect(memoized.options.async).toBe(true);

  const pending = memoized('foo');

  expect(memoized.cache.snapshot.size).toEqual(1);

  const catchSpy = vi.fn();

  await pending.catch(catchSpy);

  expect(memoized.cache.snapshot.entries).toEqual([]);

  expect(catchSpy).toHaveBeenCalledWith(error);
});

test('will notify when the manually-set value in cache resolves', async () => {
  const timeout = 200;

  const fn = (value: string) =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve(value);
      }, timeout);
    });

  const memoized = memoize(fn, { async: true });

  expect(memoized.options.async).toBe(true);

  const onUpdate = vi.fn();

  memoized.cache.on('update', onUpdate);

  const promise = Promise.resolve('bar');

  memoized.cache.set(['foo'], promise);

  expect(onUpdate).not.toHaveBeenCalled();

  await promise;

  expect(onUpdate).toHaveBeenCalled();
});

test('will notify when the manually-set value in cache rejects', async () => {
  const timeout = 200;

  const fn = (value: string) =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve(value);
      }, timeout);
    });

  const memoized = memoize(fn, { async: true });

  expect(memoized.options.async).toBe(true);

  const onDelete = vi.fn();

  memoized.cache.on('delete', onDelete);

  const catchSpy = vi.fn();

  const error = new Error('boom');
  const promise = Promise.reject(error).catch(catchSpy);

  memoized.cache.set(['foo'], promise);

  try {
    expect(onDelete).not.toHaveBeenCalled();

    await promise;
  } catch (e) {
    expect(e).toBe(error);

    expect(onDelete).toHaveBeenCalled();
  }
});

test('will fire the cache event method passed with the cache when it is added, hit, and updated', () => {
  const fn = (one: string, two: string) => ({ one, two });

  const onAdd = vi.fn();
  const onDelete = vi.fn();
  const onHit = vi.fn();
  const onUpdate = vi.fn();
  const maxSize = 2;

  const memoized = memoize(fn, { maxSize });

  memoized.cache.on('add', onAdd);
  memoized.cache.on('delete', onDelete);
  memoized.cache.on('hit', onHit);
  memoized.cache.on('update', onUpdate);

  memoized('foo', 'bar');

  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onDelete).not.toHaveBeenCalled();
  expect(onHit).not.toHaveBeenCalled();
  expect(onUpdate).not.toHaveBeenCalled();

  expect(onAdd).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo', 'bar'],
    type: 'add',
    value: { one: 'foo', two: 'bar' },
  });

  onAdd.mockReset();

  memoized('bar', 'foo');

  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onDelete).not.toHaveBeenCalled();
  expect(onHit).not.toHaveBeenCalled();
  expect(onUpdate).not.toHaveBeenCalled();

  expect(onAdd).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['bar', 'foo'],
    type: 'add',
    value: { one: 'bar', two: 'foo' },
  });

  onAdd.mockReset();

  memoized('bar', 'foo');

  expect(onAdd).not.toHaveBeenCalled();
  expect(onDelete).not.toHaveBeenCalled();
  expect(onHit).toHaveBeenCalledTimes(1);
  expect(onUpdate).not.toHaveBeenCalled();

  expect(onHit).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['bar', 'foo'],
    type: 'hit',
    value: { one: 'bar', two: 'foo' },
  });

  onHit.mockReset();

  memoized('foo', 'bar');

  expect(onAdd).not.toHaveBeenCalled();
  expect(onDelete).not.toHaveBeenCalled();
  expect(onHit).toHaveBeenCalledTimes(1);
  expect(onUpdate).toHaveBeenCalledTimes(1);

  expect(onHit).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo', 'bar'],
    type: 'hit',
    value: { one: 'foo', two: 'bar' },
  });
  expect(onUpdate).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo', 'bar'],
    type: 'update',
    value: { one: 'foo', two: 'bar' },
  });

  onHit.mockReset();
  onUpdate.mockReset();

  memoized('foo', 'bar');

  expect(onAdd).not.toHaveBeenCalled();
  expect(onDelete).not.toHaveBeenCalled();
  expect(onHit).toHaveBeenCalledTimes(1);
  expect(onUpdate).not.toHaveBeenCalled();

  expect(onHit).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['foo', 'bar'],
    type: 'hit',
    value: { one: 'foo', two: 'bar' },
  });

  onHit.mockReset();

  memoized('bar', 'baz');

  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onDelete).toHaveBeenCalledTimes(1);
  expect(onHit).not.toHaveBeenCalled();
  expect(onUpdate).not.toHaveBeenCalled();

  expect(onAdd).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['bar', 'baz'],
    type: 'add',
    value: { one: 'bar', two: 'baz' },
  });
  expect(onDelete).toHaveBeenCalledWith({
    cache: memoized.cache,
    key: ['bar', 'foo'],
    reason: 'evicted',
    type: 'delete',
    value: { one: 'bar', two: 'foo' },
  });
});

type Dictionary<Type> = Record<string, Type>;

test('if recursive calls to self will be respected at runtime', () => {
  const calc = memoize(
    (object: Record<string, any>, metadata: { c: number }): Dictionary<any> =>
      Object.keys(object).reduce((totals: Record<string, number | Array<Dictionary<any>>>, key) => {
        if (Array.isArray(object[key])) {
          totals[key] = object[key].map((subObject: Record<string, number>) => calc(subObject, metadata));
        } else {
          totals[key] = object[key].a + object[key].b + metadata.c;
        }

        return totals;
      }, {}),
    {
      maxSize: 10,
    },
  );

  const data = {
    fifth: {
      a: 4,
      b: 5,
    },
    first: [
      {
        second: {
          a: 1,
          b: 2,
        },
      },
      {
        third: [
          {
            fourth: {
              a: 2,
              b: 3,
            },
          },
        ],
      },
    ],
  };
  const metadata = {
    c: 6,
  };

  const result1 = calc(data, metadata);
  const result2 = calc(data, metadata);

  expect(result1).toEqual(result2);
});

test('will re-memoize the function with merged options if already memoized', () => {
  const fn = () => {};

  const maxSize = 5;
  const isKeyItemEqual = () => true;

  const memoized = memoize(fn, { maxSize });
  const reMemoized = memoize(memoized, { isKeyItemEqual });

  expect(reMemoized).not.toBe(memoized);
  expect(reMemoized.options.maxSize).toBe(maxSize);
  expect(reMemoized.options.isKeyItemEqual).toBe(isKeyItemEqual);
});

test('will throw an error if not a function', () => {
  const fn = 123;

  expect(() => memoize(fn as any)).toThrow();
});

describe('documentation examples', () => {
  test('matches simple usage', () => {
    const assembleToObject = (one: string, two: string) => ({ one, two });

    const memoized = memoize(assembleToObject);

    const result1 = memoized('one', 'two');
    const result2 = memoized('one', 'two');

    expect(result1).toEqual({ one: 'one', two: 'two' });
    expect(result2).toBe(result1);
  });

  test('matches for option `isKeyItemEqual`', () => {
    interface ContrivedObject {
      deep: string;
    }

    const deepObject = (object: { foo: ContrivedObject; bar: ContrivedObject; baz?: any }) => ({
      foo: object.foo,
      bar: object.bar,
    });

    const memoizedDeepObject = memoize(deepObject, {
      isKeyItemEqual: deepEqual,
    });

    const result1 = memoizedDeepObject({
      foo: {
        deep: 'foo',
      },
      bar: {
        deep: 'bar',
      },
      baz: {
        deep: 'baz',
      },
    });
    const result2 = memoizedDeepObject({
      foo: {
        deep: 'foo',
      },
      bar: {
        deep: 'bar',
      },
      baz: {
        deep: 'baz',
      },
    });

    expect(result1).toEqual({
      foo: { deep: 'foo' },
      bar: { deep: 'bar' },
    });
    expect(result2).toBe(result1);
  });

  test('uses deep equality check for option `isKeyItemEqual` of `deep`', () => {
    interface ContrivedObject {
      foo: string;
      bar: { baz: number };
    }

    const deepObject = (object: ContrivedObject) => ({
      foo: object.foo,
      bar: object.bar.baz,
    });

    const memoizedShape = memoize(deepObject, { isKeyItemEqual: 'deep' });

    const result1 = memoizedShape({ foo: 'foo', bar: { baz: 123 } });
    const result2 = memoizedShape({ foo: 'foo', bar: { baz: 123 } });

    expect(result1).toEqual({ foo: 'foo', bar: 123 });
    expect(result2).toBe(result1);
  });

  test('uses shallow equality check for option `isKeyItemEqual` of `shallow`', () => {
    interface ContrivedObject {
      foo: string;
      bar: number;
      baz: string;
    }

    const deepObject = (object: ContrivedObject) => ({
      foo: object.foo,
      bar: object.bar,
    });

    const memoizedShape = memoize(deepObject, { isKeyItemEqual: 'shallow' });

    const result1 = memoizedShape({ foo: 'foo', bar: 123, baz: 'baz' });
    const result2 = memoizedShape({ foo: 'foo', bar: 123, baz: 'baz' });

    expect(result1).toEqual({ foo: 'foo', bar: 123 });
    expect(result2).toBe(result1);
  });

  test('matches for option `isKeyEqual`', () => {
    interface ContrivedObject {
      foo: string;
      bar: number;
      baz: string;
    }

    const deepObject = (object: ContrivedObject) => ({
      foo: object.foo,
      bar: object.bar,
    });

    const memoizedShape = memoize(deepObject, {
      // receives the full key in cache and the full key of the most recent call
      isKeyEqual(key1, key2) {
        const object1 = key1[0];
        const object2 = key2[0];

        return has(object1, 'foo') && has(object2, 'foo') && object1.bar === object2.bar;
      },
    });

    const result1 = memoizedShape({ foo: 'foo', bar: 123, baz: 'baz' });
    const result2 = memoizedShape({ foo: 'foo', bar: 123, baz: 'baz' });

    expect(result1).toEqual({ foo: 'foo', bar: 123 });
    expect(result2).toBe(result1);
  });

  test('matches for option `async`', async () => {
    const fn = (one: string, two: string) => {
      return new Promise((_resolve, reject) => {
        setTimeout(() => {
          reject(new Error(JSON.stringify({ one, two })));
        }, 500);
      });
    };

    const memoized = memoize(fn, { async: true });

    const pending = memoized('one', 'two');

    expect(memoized.cache.snapshot.entries).toEqual([[['one', 'two'], expect.any(Promise)]]);

    const catchSpy = vi.fn();

    await pending.catch(catchSpy);

    expect(memoized.cache.snapshot.entries).toEqual([]);

    expect(catchSpy).toHaveBeenCalledWith(new Error('{"one":"one","two":"two"}'));
  });

  test('matches for option `maxSize`', () => {
    const manyPossibleArgs = vi.fn((one: string, two: string) => [one, two]);

    const memoized = memoize(manyPossibleArgs, { maxSize: 3 });

    memoized('one', 'two');
    memoized('two', 'three');
    memoized('three', 'four');

    expect(manyPossibleArgs).toHaveBeenCalledTimes(3);

    expect(memoized.cache.snapshot.entries).toEqual([
      [
        ['three', 'four'],
        ['three', 'four'],
      ],
      [
        ['two', 'three'],
        ['two', 'three'],
      ],
      [
        ['one', 'two'],
        ['one', 'two'],
      ],
    ]);

    manyPossibleArgs.mockClear();

    memoized('one', 'two');
    memoized('two', 'three');
    memoized('three', 'four');

    expect(manyPossibleArgs).not.toHaveBeenCalled();

    memoized('four', 'five');

    expect(manyPossibleArgs).toHaveBeenCalled();
  });

  test('matches for event listeners', () => {
    const fn = (one: string, two: string) => ({ one, two });
    const options = { maxSize: 2 };

    const onAdd = vi.fn();
    const onHit = vi.fn();
    const onUpdate = vi.fn();

    const memoized = memoize(fn, options);

    memoized.cache.on('add', onAdd);
    memoized.cache.on('hit', onHit);
    memoized.cache.on('update', onUpdate);

    memoized('foo', 'bar'); // cache has been added to
    memoized('foo', 'bar');
    memoized('foo', 'bar');

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith({
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'add',
      value: { one: 'foo', two: 'bar' },
    });

    expect(onHit).toHaveBeenCalledTimes(2);
    expect(onHit).toHaveBeenNthCalledWith(1, {
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'hit',
      value: { one: 'foo', two: 'bar' },
    });
    expect(onHit).toHaveBeenNthCalledWith(2, {
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'hit',
      value: { one: 'foo', two: 'bar' },
    });

    expect(onUpdate).not.toHaveBeenCalled();

    onAdd.mockClear();
    onHit.mockClear();

    memoized('bar', 'foo');
    memoized('bar', 'foo');
    memoized('bar', 'foo');

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith({
      cache: memoized.cache,
      key: ['bar', 'foo'],
      type: 'add',
      value: { one: 'bar', two: 'foo' },
    });

    expect(onHit).toHaveBeenCalledTimes(2);
    expect(onHit).toHaveBeenNthCalledWith(1, {
      cache: memoized.cache,
      key: ['bar', 'foo'],
      type: 'hit',
      value: { one: 'bar', two: 'foo' },
    });
    expect(onHit).toHaveBeenNthCalledWith(2, {
      cache: memoized.cache,
      key: ['bar', 'foo'],
      type: 'hit',
      value: { one: 'bar', two: 'foo' },
    });

    expect(onUpdate).not.toHaveBeenCalled();

    onAdd.mockClear();
    onHit.mockClear();

    memoized('foo', 'bar');
    memoized('foo', 'bar');
    memoized('foo', 'bar');

    expect(onAdd).not.toHaveBeenCalled();

    expect(onHit).toHaveBeenCalledTimes(3);
    expect(onHit).toHaveBeenNthCalledWith(1, {
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'hit',
      value: { one: 'foo', two: 'bar' },
    });
    expect(onHit).toHaveBeenNthCalledWith(2, {
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'hit',
      value: { one: 'foo', two: 'bar' },
    });
    expect(onHit).toHaveBeenNthCalledWith(3, {
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'hit',
      value: { one: 'foo', two: 'bar' },
    });

    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith({
      cache: memoized.cache,
      key: ['foo', 'bar'],
      type: 'update',
      value: { one: 'foo', two: 'bar' },
    });

    memoized.cache.off('add', onAdd);
    memoized.cache.off('hit', onHit);
    memoized.cache.off('update', onUpdate);

    memoized('bar', 'foo');

    onAdd.mockClear();
    onHit.mockClear();
    onUpdate.mockClear();

    memoized('foo', 'bar');
    memoized('baz', 'quz');
    memoized('foo', 'bar');

    expect(onAdd).not.toHaveBeenCalled();
    expect(onHit).not.toHaveBeenCalled();
    expect(onUpdate).not.toHaveBeenCalled();

    expect(() => {
      memoized.cache.off('add', onAdd);
      memoized.cache.off('hit', onHit);
      memoized.cache.off('update', onUpdate);
    }).not.toThrow();
  });

  test('matches for option `transformKey`', () => {
    const ignoreFunctionArg = vi.fn((one: string, two: () => void) => ({
      one,
      two,
    }));

    const memoized = memoize(ignoreFunctionArg, {
      isKeyEqual: (key1, key2) => key1[0] === key2[0],
      // Cache based on the serialized first parameter
      transformKey: (args) => [
        JSON.stringify(args, (_key: string, value: any) => (typeof value === 'function' ? value.toString() : value)),
      ],
    });

    memoized('one', () => {});
    memoized('one', () => {});

    expect(ignoreFunctionArg).toHaveBeenCalledTimes(1);
    expect(memoized.cache.snapshot.entries).toEqual([
      [['["one","() => {}"]'], { one: 'one', two: expect.any(Function) }],
    ]);
    expect(memoized.cache.get(['one', () => {}])).toEqual({
      one: 'one',
      two: expect.any(Function),
    });
  });

  test('handles combined transformers', () => {
    const fn = (one: string, two: string, three: string) => [one, two, three];
    const memoized = memoize(fn, {
      maxArgs: 1,
      serialize: true,
      transformKey: (args) => args.slice(1),
    });

    const result = memoized('foo', 'bar', 'baz');

    expect(result).toEqual(['foo', 'bar', 'baz']);
    expect(memoized.cache.snapshot.keys).toEqual([['["bar"]']]);
  });

  test('handles composition', () => {
    const fn = (one: string, two: string, three: string) => [one, two, three];
    const maxArgs = memoize(fn, { maxArgs: 1 });
    const serialize = memoize(maxArgs, { serialize: true });
    const transformKey = memoize(serialize, {
      transformKey: (args) => args.slice(1),
    });

    const result = transformKey('foo', 'bar', 'baz');

    expect(result).toEqual(['foo', 'bar', 'baz']);
    expect(transformKey.cache.snapshot.keys).toEqual([['["bar"]']]);
  });
});

describe('cache mutation methods', () => {
  test('should allow getting values in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn, { maxSize: 2 });

    const onHitSpy = vi.fn();
    const onUpdateSpy = vi.fn();

    memoized.cache.on('hit', onHitSpy);
    memoized.cache.on('update', onUpdateSpy);

    memoized('foo', 'bar');

    expect(memoized.cache.get(['foo', 'bar'])).toBe('foobar');
    expect(memoized.cache.get(['bar', 'baz'])).toBe(undefined);

    expect(onHitSpy).toHaveBeenCalledTimes(1);
    expect(onUpdateSpy).not.toHaveBeenCalled();

    memoized('bar', 'baz');

    onHitSpy.mockClear();
    onUpdateSpy.mockClear();

    expect(memoized.cache.get(['foo', 'bar'])).toBe('foobar');
    expect(memoized.cache.get(['bar', 'baz'])).toBe('barbaz');

    expect(onHitSpy).toHaveBeenCalledTimes(2);
    expect(onUpdateSpy).toHaveBeenCalledTimes(2);
  });

  test('should correctly identify entries in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    memoized('foo', 'bar');

    expect(memoized.cache.has(['foo', 'bar'])).toBe(true);
    expect(memoized.cache.has(['bar', 'baz'])).toBe(false);
  });

  test('should allow adding values to cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    expect(memoized.cache.snapshot.entries).toEqual([]);

    memoized.cache.set(['foo', 'bar'], 'foobar');

    expect(memoized.cache.snapshot.entries).toEqual([[['foo', 'bar'], 'foobar']]);

    expect(memoized.cache.get(['foo', 'bar'])).toBe('foobar');

    memoized('foo', 'bar');

    expect(fn).not.toHaveBeenCalled();
  });

  test('should allow updating values in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    memoized('foo', 'bar');

    fn.mockClear();

    expect(memoized.cache.snapshot.entries).toEqual([[['foo', 'bar'], 'foobar']]);

    memoized.cache.set(['foo', 'bar'], 'OVERRIDE');

    expect(memoized.cache.snapshot.entries).toEqual([[['foo', 'bar'], 'OVERRIDE']]);

    expect(memoized.cache.get(['foo', 'bar'])).toBe('OVERRIDE');

    memoized('foo', 'bar');

    expect(fn).not.toHaveBeenCalled();
  });

  test('should allow updating older values in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn, { maxSize: 2 });

    memoized('foo', 'bar');
    memoized('bar', 'baz');

    fn.mockClear();

    expect(memoized.cache.snapshot.entries).toEqual([
      [['bar', 'baz'], 'barbaz'],
      [['foo', 'bar'], 'foobar'],
    ]);

    memoized.cache.set(['foo', 'bar'], 'OVERRIDE');

    expect(memoized.cache.snapshot.entries).toEqual([
      [['foo', 'bar'], 'OVERRIDE'],
      [['bar', 'baz'], 'barbaz'],
    ]);

    expect(memoized.cache.get(['foo', 'bar'])).toBe('OVERRIDE');

    memoized('foo', 'bar');

    expect(fn).not.toHaveBeenCalled();
  });

  test('should pass the reason when adding values to cache', () => {
    const memoized = memoize((one: string, two: string) => one + two, { maxSize: 2 });
    const onAddSpy = vi.fn();

    memoized.cache.on('add', onAddSpy);

    memoized.cache.set(['foo', 'bar'], 'foobar');
    memoized.cache.set(['bar', 'baz'], 'barbaz', 'preload');

    expect(onAddSpy).toHaveBeenCalledTimes(2);
    expect(onAddSpy.mock.calls[0]![0]).toMatchObject({ key: ['foo', 'bar'], reason: 'explicit set', type: 'add' });
    expect(onAddSpy.mock.calls[1]![0]).toMatchObject({ key: ['bar', 'baz'], reason: 'preload', type: 'add' });
  });

  test('should notify once when updating values in cache', () => {
    const memoized = memoize((one: string, two: string) => one + two, { maxSize: 2 });
    const onUpdateSpy = vi.fn();

    memoized('foo', 'bar');
    memoized('bar', 'baz');

    memoized.cache.on('update', onUpdateSpy);

    // Most recent entry, so the cache is not reordered.
    memoized.cache.set(['bar', 'baz'], 'OVERRIDE');

    expect(onUpdateSpy).toHaveBeenCalledTimes(1);
    expect(onUpdateSpy.mock.calls[0]![0]).toMatchObject({
      key: ['bar', 'baz'],
      reason: 'explicit set',
      type: 'update',
      value: 'OVERRIDE',
    });

    onUpdateSpy.mockClear();

    // Same value on the most recent entry, so nothing changed.
    memoized.cache.set(['bar', 'baz'], 'OVERRIDE');

    expect(onUpdateSpy).not.toHaveBeenCalled();

    // Older entry, so the cache is reordered.
    memoized.cache.set(['foo', 'bar'], 'OVERRIDE');

    expect(onUpdateSpy).toHaveBeenCalledTimes(1);
    expect(onUpdateSpy.mock.calls[0]![0]).toMatchObject({ key: ['foo', 'bar'], reason: 'explicit set' });
  });

  test('should use SameValue equality to determine whether the value changed', () => {
    const memoized = memoize((value: number) => value, { maxSize: 2 });
    const onUpdateSpy = vi.fn();

    memoized(NaN);
    memoized(0);

    memoized.cache.on('update', onUpdateSpy);

    // `0` and `-0` are different values, even though `0 === -0`.
    memoized.cache.set([0], -0);

    expect(onUpdateSpy).toHaveBeenCalledTimes(1);
    expect(Object.is(memoized.cache.get([0]), -0)).toBe(true);

    onUpdateSpy.mockClear();

    memoized.cache.set([NaN], NaN);
    onUpdateSpy.mockClear();

    // `NaN` is the same value as `NaN`, even though `NaN !== NaN`.
    memoized.cache.set([NaN], NaN);

    expect(onUpdateSpy).not.toHaveBeenCalled();
  });

  test('allows deleting values in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    memoized.cache.set(['foo', 'bar'], 'foobar');

    expect(memoized.cache.snapshot.entries).toEqual([[['foo', 'bar'], 'foobar']]);

    const result = memoized.cache.delete(['foo', 'bar']);

    expect(result).toBe(true);

    expect(memoized.cache.snapshot.entries).toEqual([]);
  });

  test('allows deleting older values in cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn, { maxSize: 3 });

    memoized.cache.set(['foo', 'bar'], 'foobar');
    memoized.cache.set(['bar', 'baz'], 'barbaz');
    memoized.cache.set(['baz', 'quz'], 'bazquz');

    expect(memoized.cache.snapshot.entries).toEqual([
      [['baz', 'quz'], 'bazquz'],
      [['bar', 'baz'], 'barbaz'],
      [['foo', 'bar'], 'foobar'],
    ]);

    const result = memoized.cache.delete(['bar', 'baz']);

    expect(result).toBe(true);

    expect(memoized.cache.snapshot.entries).toEqual([
      [['baz', 'quz'], 'bazquz'],
      [['foo', 'bar'], 'foobar'],
    ]);
  });

  test('returns false when deleting an item that does not exist', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    memoized.cache.set(['foo', 'bar'], 'foobar');

    expect(memoized.cache.delete(['bar', 'baz'])).toBe(false);

    const result = memoized.cache.delete(['foo', 'bar']);

    expect(result).toBe(true);

    expect(memoized.cache.delete(['foo', 'bar'])).toBe(false);
  });

  test('allows clearing cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn, { maxSize: 3 });

    const deleteSpy = vi.fn();

    memoized.cache.on('delete', deleteSpy);

    memoized('foo', 'bar');
    memoized('bar', 'baz');
    memoized('baz', 'quz');

    expect(memoized.cache.snapshot.entries).toEqual([
      [['baz', 'quz'], 'bazquz'],
      [['bar', 'baz'], 'barbaz'],
      [['foo', 'bar'], 'foobar'],
    ]);

    memoized.cache.clear();

    expect(memoized.cache.snapshot.entries).toEqual([]);
    expect(deleteSpy).toHaveBeenCalledTimes(3);
  });

  test('does nothing when clearing an empty cache', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn, { maxSize: 3 });

    const deleteSpy = vi.fn();

    memoized.cache.on('delete', deleteSpy);

    memoized.cache.clear();

    expect(memoized.cache.snapshot.entries).toEqual([]);
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  test('supports removal in listener', () => {
    const fn = vi.fn((one: string, two: string) => one + two);
    const memoized = memoize(fn);

    const hitSpy = vi.fn(() => {
      memoized.cache.off('hit', hitSpy);
    });
    memoized.cache.on('hit', hitSpy);

    const persistentHitSpy = vi.fn();
    memoized.cache.on('hit', persistentHitSpy);

    memoized('foo', 'bar');
    memoized('foo', 'bar');
    memoized('foo', 'bar');
    memoized('foo', 'bar');
    memoized('foo', 'bar');

    expect(hitSpy).toHaveBeenCalledTimes(1);
    expect(persistentHitSpy).toHaveBeenCalledTimes(4);
  });
});

describe('cache invalidation integrity', () => {
  test('does not restore cleared entries when an async entry rejects after the clear', async () => {
    const rejects: Array<(error: Error) => void> = [];
    const memoized = memoize(
      (_value: number) =>
        new Promise((_resolve, reject) => {
          rejects.push(reject);
        }),
      { async: true, maxSize: 5 },
    );

    [1, 2, 3].forEach((value) => {
      memoized(value).catch(() => undefined);
    });

    expect(memoized.cache.size).toBe(3);

    memoized.cache.clear();

    expect(memoized.cache.size).toBe(0);

    // Reject the node that was the head of the list; before it was marked as removed, its
    // stale `n` pointer would be reinstated as the head of the cache.
    rejects[2]!(new Error('rejected'));

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.snapshot.keys).toEqual([]);
    expect(memoized.cache.has([1])).toBe(false);
    expect(memoized.cache.has([2])).toBe(false);
  });

  test('does not notify of an update when an async entry resolves after the clear', async () => {
    let resolvePending: (value: number) => void = () => undefined;

    const memoized = memoize(
      (_value: number) =>
        new Promise((resolve) => {
          resolvePending = resolve;
        }),
      { async: true },
    );

    const pending = memoized(1);

    const updateSpy = vi.fn();
    memoized.cache.on('update', updateSpy);

    memoized.cache.clear();

    resolvePending(1);

    await pending;

    expect(updateSpy).not.toHaveBeenCalled();
    expect(memoized.cache.size).toBe(0);
  });

  test('ignores a repeated delete of the same node', () => {
    const memoized = memoize((value: number) => value, { maxSize: 3 });

    memoized(1);
    memoized(2);
    memoized(3);

    const node = memoized.cache.h!;

    memoized.cache.d(node, 'first');

    expect(memoized.cache.size).toBe(2);

    memoized.cache.d(node, 'second');

    expect(memoized.cache.size).toBe(2);
    expect(memoized.cache.snapshot.keys).toEqual([[2], [1]]);
  });

  test('releases the neighbors of a deleted node', () => {
    const memoized = memoize((value: number) => value, { maxSize: 3 });

    memoized(1);
    memoized(2);
    memoized(3);

    const deleted = memoized.cache.h!;

    memoized.cache.delete([3]);

    // Holding a deleted node must not hold the rest of the list alive with it.
    expect(deleted.n).toBeUndefined();
    expect(deleted.p).toBeUndefined();
    expect(deleted.r).toBe(true);
  });

  test('releases the neighbors on clear when a node can outlive the cache', () => {
    // An async cache hands node references to its promise handlers, so a cleared node can
    // still be reached and has to be marked and unlinked. A synchronous cache with nothing
    // listening drops the whole graph at once and skips that walk.
    const memoized = memoize((value: number) => Promise.resolve(value), { async: true, maxSize: 3 });

    memoized(1);
    memoized(2);
    memoized(3);

    const head = memoized.cache.h!;
    const tail = memoized.cache.t!;

    memoized.cache.clear();

    expect(head.n).toBeUndefined();
    expect(head.p).toBeUndefined();
    expect(head.r).toBe(true);
    expect(tail.n).toBeUndefined();
    expect(tail.p).toBeUndefined();
    expect(tail.r).toBe(true);
  });

  test('clears a synchronous cache with no listeners', () => {
    const memoized = memoize((value: number) => value, { maxSize: 3 });

    memoized(1);
    memoized(2);
    memoized(3);

    memoized.cache.clear();

    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.h).toBeUndefined();
    expect(memoized.cache.t).toBeUndefined();
    expect(memoized.cache.snapshot.keys).toEqual([]);
    expect(memoized.cache.has([1])).toBe(false);

    memoized(4);

    expect(memoized.cache.size).toBe(1);
    expect(memoized.cache.snapshot.keys).toEqual([[4]]);
  });

  test('emits a delete for every entry when clearing a single-entry cache', () => {
    const memoized = memoize((value: number) => value);
    const deleteSpy = vi.fn();

    memoized.cache.on('delete', deleteSpy);

    memoized(1);
    memoized.cache.clear();

    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy.mock.calls[0]![0]).toMatchObject({ key: [1], reason: 'explicit clear', type: 'delete' });
    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.h).toBeUndefined();
    expect(memoized.cache.t).toBeUndefined();
  });
});

describe('single-entry cache fast path', () => {
  test('emits the eviction before the addition when replacing the only entry', () => {
    const memoized = memoize((value: number) => value);
    const events: string[] = [];

    memoized.cache.on('add', ({ key, reason }) => {
      events.push(`add:${String(key[0])}:${String(reason)}`);
    });
    memoized.cache.on('delete', ({ key, reason }) => {
      events.push(`delete:${String(key[0])}:${String(reason)}`);
    });

    memoized(1);
    memoized(2);

    expect(events).toEqual(['add:1:undefined', 'delete:1:evicted', 'add:2:undefined']);
    expect(memoized.cache.size).toBe(1);
    expect(memoized.cache.snapshot.keys).toEqual([[2]]);
  });

  test('keeps head, tail and size consistent across repeated replacement', () => {
    const memoized = memoize((value: number) => value * 2);

    for (let index = 0; index < 5; ++index) {
      expect(memoized(index)).toBe(index * 2);
      expect(memoized.cache.size).toBe(1);
      expect(memoized.cache.h).toBe(memoized.cache.t);
      expect(memoized.cache.h!.n).toBeUndefined();
      expect(memoized.cache.h!.p).toBeUndefined();
    }

    expect(memoized.cache.snapshot).toEqual({
      entries: [[[4], 8]],
      keys: [[4]],
      size: 1,
      values: [8],
    });
  });

  test('still supports the general cache methods after the fast path has run', () => {
    const memoized = memoize((value: number) => value);

    memoized(1);
    memoized(2);

    memoized.cache.set([3], 30);

    expect(memoized.cache.size).toBe(1);
    expect(memoized.cache.get([3])).toBe(30);

    expect(memoized.cache.delete([3])).toBe(true);
    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.h).toBeUndefined();
    expect(memoized.cache.t).toBeUndefined();

    expect(memoized(4)).toBe(4);
    expect(memoized.cache.size).toBe(1);

    memoized.cache.clear();

    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.snapshot.keys).toEqual([]);
  });

  test('removes the only entry when its promise rejects', async () => {
    const memoized = memoize((value: number) => Promise.reject(new Error(`nope ${value}`)), { async: true });

    await expect(memoized(1)).rejects.toThrow('nope 1');

    expect(memoized.cache.size).toBe(0);
    expect(memoized.cache.h).toBeUndefined();
    expect(memoized.cache.t).toBeUndefined();
  });

  test('does not remove a replacement entry when the entry it replaced rejects', async () => {
    const rejects: Array<(error: Error) => void> = [];
    const memoized = memoize(
      (_value: number) =>
        new Promise((_resolve, reject) => {
          rejects.push(reject);
        }),
      { async: true },
    );

    const first = memoized(1);
    first.catch(() => undefined);

    memoized(2).catch(() => undefined);

    // `1` was evicted by `2`; its rejection must not disturb the entry now held.
    rejects[0]!(new Error('nope'));

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(memoized.cache.size).toBe(1);
    expect(memoized.cache.snapshot.keys).toEqual([[2]]);
  });
});
