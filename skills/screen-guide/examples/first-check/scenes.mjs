// What is done on the screen, and when. The seconds are those of the film. rec.mjs films it; film.html shows it on the laptop.
export default {
  app: 'app',                            // a folder of pages beside this file. For an app that is already running: url: 'http://localhost:3000'
  address: 'app.cronbird.example',       // what the address bar shows in its place
  zone: 'Africa/Harare',
  scenes: {
    make: {
      from: 7.1, clock: '2027-03-09 09:41', warm: 0.05, at: [700, -60],
      do: async (d) => {
        await d.wait(.7); await d.click('btn:New check', { dur: .9 }); await d.mark('sheet')
        await d.type('label:What is the job called?', 'Nightly backup', { dur: .5, cps: 15 })
        await d.click('btn:Every day', { dur: .55 })
        await d.click('label:At what time?', { dur: .5 }); await d.key('a', { ctrl: true }); await d.type('02:00', { cps: 9 })
        await d.click('btn:Create check', { dur: .6 }); await d.mark('made'); await d.move([880, 560], { dur: .6 }); await d.wait(.5)
        await d.move('btn:Copy', { dur: .7 }); await d.mark('line', '.code'); await d.wait(.15); await d.press(); await d.wait(1.6)
      },
    },
    ran: {
      from: 27.1, after: 'make', open: '/checks/9kq2', clock: '2027-03-09 09:43', at: [760, 620],
      do: async (d) => {
        await d.wait(1.1); d.hear('mar:E5', .6); d.hear('ding', .5); await d.ev('ping("9kq2")'); await d.mark('ping', '.big'); await d.wait(1.5)
        await d.click('btn:← Checks', { dur: .8 }); await d.move('text:Nightly backup', { dur: .8, dx: 120, dy: 8 }); await d.wait(1.5)
      },
    },
    late: {
      from: 35.9, after: 'ran', open: '/checks', clock: '2027-03-10 02:29:57.6', at: [620, 300],
      do: async (d) => { await d.see('.row.late'); d.hear('wrong', .8); await d.mark('late', '.row.late'); await d.wait(4) },
    },
  },
}
