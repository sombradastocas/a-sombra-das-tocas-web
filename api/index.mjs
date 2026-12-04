export default async (req, res) => {
    const { reqHandler } = await import('../dist/sombra-das-tocas/server/server.mjs');
    return reqHandler(req, res);
};
