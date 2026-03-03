const getRandomValue = (array: number[] | string[]): number | string => array[Math.floor(Math.random() * array.length)];

export const doSomeHeavyTask = () => {
    const ms = getRandomValue([100, 150, 200, 300, 600, 500, 1000, 1400, 2500]);
    const shouldThrowError = getRandomValue([1, 2, 3, 4, 5]) === 5;
    if (shouldThrowError) {
        const randomError = getRandomValue([
            'DB Payment failure', 'DB Server issue', 'Acces Denied', 'Not found error'
        ]);
        throw new Error(randomError as string);
    }
    return new Promise((resolve, reject) => setTimeout(() => resolve(ms), ms as number));
}