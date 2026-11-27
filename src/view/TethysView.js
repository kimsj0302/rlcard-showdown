import React, { useEffect, useState } from 'react';

const moduleUrl = '/simulation/tethys/tethys-env.mjs';

export default function TethysView() {
  const [api, setApi] = useState(null);
  const [game, setGame] = useState(null);
  const [state, setState] = useState(null);

  useEffect(() => {
    import(/* webpackIgnore: true */ moduleUrl).then((loaded) => {
      const nextGame = new loaded.TethysGame({ seed: Date.now() });
      setApi(loaded);
      setGame(nextGame);
      setState(nextGame.publicState(0));
    });
  }, []);

  const step = (action) => {
    game.step(action);
    setState(game.publicState(0));
  };
  const restart = () => {
    const nextGame = new api.TethysGame({ seed: Date.now() });
    setGame(nextGame);
    setState(nextGame.publicState(0));
  };
  if (!state) return <div className="container"><h3>Loading Tethys environment…</h3></div>;
  const current = state.players[state.currentPlayer];
  const legal = game.getLegalActions();
  return <div className="container" style={{ maxWidth: 980 }}>
    <h2>Deeper Orbit · RLCard Showdown</h2>
    <p>RLCard Showdown React client · Tethys self-play environment</p>
    <button className="btn btn-primary" onClick={restart}>New game</button>
    <h4>{state.done ? 'Game over' : `Player ${state.currentPlayer + 1} turn`} · Deck {state.deckCount}</h4>
    <div className="row">{['A', 'B', 'C'].map((orbit) => <div className="col-md-4" key={orbit}><h4>Orbit {orbit}</h4>{state.orbits[orbit].map((card, slot) => <div key={slot} style={{ border: '1px solid #ddd', margin: 4, minHeight: 46, padding: 10 }}>Seat {slot + 1}: {card ? card.value : '—'}</div>)}</div>)}</div>
    <h4>Scores</h4><ul>{state.players.map((player) => <li key={player.id}>Player {player.id + 1}: {player.score} points · {player.handCount} cards</li>)}</ul>
    {!state.done && current.id === 0 && <div><h4>Your hand</h4>{[...new Set(current.hand)].map((value) => <div key={value}><strong>{value}</strong> {['A', 'B', 'C'].flatMap((orbit) => state.orbits[orbit].map((card, slot) => !card && <button key={`${orbit}-${slot}`} className="btn btn-default btn-sm" style={{ margin: 3 }} onClick={() => step(api.encodeAction({ value, orbit, slot }))}>{orbit}-{slot + 1}</button>))}</div>)}</div>}
    {!state.done && current.id !== 0 && <button className="btn btn-primary" onClick={() => step(api.randomAction(game.getState()))}>Advance AI</button>}
  </div>;
}
