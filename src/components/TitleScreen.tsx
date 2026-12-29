import React, { useState } from 'react';
import { Lock, Music, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { LEVELS } from '../game/levels';
import type { LevelId, SaveData } from '../game/types';
import { TrophyRoom } from './TrophyRoom';

const HERO_IMG = '/src/assets/images/grandma_wifi_title_hero_1798431437834.jpg';
const ROUTER_IMG = '/src/assets/images/router_icon_art_1798431436361.jpg';

interface TitleScreenProps {
  save: SaveData;
  selectedLevel: LevelId;
  onSelectLevel: (id: LevelId) => void;
  onStart: (id: LevelId) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

export function TitleScreen({
  save,
  selectedLevel,
  onSelectLevel,
  onStart,
  onToggleMute,
  onToggleMusic,
}: TitleScreenProps) {
  const [heroError, setHeroError] = useState(false);
  const [routerError, setRouterError] = useState(false);

  const activeConfig = LEVELS.find((l) => l.id === selectedLevel) ?? LEVELS[0];

  return (
    <div className="min-h-screen bg-[#1f140e] text-[#fbf3e4]">
      {/* Clean minimal header bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <span className="font-display text-2xl tracking-tight text-[#fff4dc] whitespace-nowrap shrink-0">
          हजुरआमाको वाइ-फाइ
        </span>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#d9c1a1]">
          <a href="#levels" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            तहहरू
          </a>
          <a href="#trophies" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            ट्रफी कोठा
          </a>
          <a href="#howto" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            कसरी खेल्ने
          </a>
          <a href="#controls" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            कन्ट्रोल
          </a>
        </nav>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={save.musicEnabled ? 'नेपाली संगीत बन्द गर्नुहोस्' : 'नेपाली संगीत बजाउनुहोस्'}
            title={save.musicEnabled ? 'नेपाली संगीत चालु' : 'नेपाली संगीत बन्द'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
              save.musicEnabled && !save.muted
                ? 'bg-[#4f2e1d] text-amber-300 hover:bg-[#613924]'
                : 'bg-[#332116] text-[#9b8065] hover:bg-[#462f20]'
            }`}
          >
            <Music className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={save.muted ? 'आवाज खोल्नुहोस्' : 'आवाज बन्द गर्नुहोस्'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#332116] text-[#f5e3c7] hover:bg-[#462f20] transition-colors"
          >
            {save.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => onStart(selectedLevel)}
            className="rounded-xl bg-[#b42336] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#991b2c] transition-colors whitespace-nowrap shrink-0 active:scale-95"
          >
            खेल सुरु गरौँ
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-2 space-y-14">
        {/* Hero split */}
        <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-5 lg:col-span-5">
            <div className="text-sm font-semibold text-amber-300">
              नेपाली २डी कमेडी · पीसी र मोबाइल
            </div>
            <h1 className="font-display text-[clamp(2.6rem,5vw,4.25rem)] leading-[1.05] text-[#fff6e5] [text-wrap:balance]">
              हजुरआमाको वाइ-फाइ
            </h1>
            <p className="text-xl font-semibold text-[#f3b982]">
              वाइ-फाइ छैन। खाजा धेरै छ।
            </p>
            <p className="max-w-lg text-base leading-relaxed text-[#e3ceb0]">
              तिम्रो अनलाइन म्याच सुरु हुन लागिसक्यो! हजुरआमा तार थुत्छिन्, राउटर पुछेर दराजमा लुकाउँछिन्, अनि फेरि तात्तातो म:म र चिया लिएर आउँछिन्। हजुरआमालाई नरिसाई अनि खाएर ननिदाई चारवटै बत्ती हरियो पार!
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onStart(selectedLevel)}
                className="flex items-center gap-2.5 rounded-2xl bg-[#b42336] px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-[#b42336]/25 transition-transform hover:bg-[#991b2c] active:scale-95 whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>{activeConfig.nameNe} सुरु गरौँ</span>
              </button>
              <a
                href="#levels"
                className="text-sm font-semibold text-[#f5d5a7] underline-offset-4 hover:underline whitespace-nowrap"
              >
                तह छान्नुहोस् →
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-[#2c1c13] shadow-2xl ring-1 ring-[#6c4730]/50 lg:col-span-7">
            {!heroError ? (
              <img
                src={HERO_IMG}
                alt="हजुरआमा म:म र चिया लिएर बसिरहनुभएको र नाति वाइ-फाइ तार मिलाउँदै गरेको रमाइलो दृश्य"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="h-full min-h-[260px] w-full object-cover lg:min-h-[390px]"
              />
            ) : (
              <div className="flex min-h-[300px] h-full w-full items-center justify-center bg-gradient-to-br from-[#6d222f] to-[#2c1c13] p-8 text-center">
                <div>
                  <div className="font-display text-4xl text-[#fff4dc]">वाइ-फाइ छैन।</div>
                  <div className="mt-2 text-lg text-amber-200">खाजा धेरै छ।</div>
                </div>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f140e]/85 via-[#1f140e]/25 to-transparent p-5">
              <div className="text-xs font-medium text-[#f5e1c3]">
                ४ तह · ३ मिनी-गेम · खाजाको दुविधा · नेपाली हास्य खेल
              </div>
            </div>
          </div>
        </section>

        {/* Level selector */}
        <section id="levels" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#4a3122] pb-3">
            <div>
              <h2 className="font-display text-3xl text-[#fff4dc]">खेलका ४ तहहरू</h2>
              <p className="text-sm text-[#cbb08c]">
                प्रत्येक तहमा नयाँ झमेला र अझ धेरै खाजा थपिँदै जान्छ!
              </p>
            </div>
            <span className="text-xs text-[#cbb08c]">
              खुला तह: <strong className="font-mono-num text-[#fff4dc]">{save.unlocked.length}/4</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((lvl) => {
              const unlocked = save.unlocked.includes(lvl.id);
              const record = save.records[lvl.id];
              const isSelected = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`flex flex-col justify-between rounded-2xl p-5 text-left transition-all ${
                    !unlocked
                      ? 'cursor-not-allowed bg-[#261810] opacity-55'
                      : isSelected
                        ? 'bg-[#3b2418] ring-2 ring-amber-400 shadow-lg'
                        : 'bg-[#2b1b12] hover:bg-[#362217]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#d6b995]">
                      <span>तह {lvl.order}</span>
                      {unlocked ? (
                        <span className="font-mono-num">{lvl.timeLimitSec}s</span>
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <h3 className="font-display text-2xl text-[#fff4dc]">{lvl.nameNe}</h3>
                    <p className="text-sm leading-snug text-[#d6be9e]">{lvl.subtitleNe}</p>
                    <div className="pt-1 text-xs text-amber-200/90">
                      {lvl.featuresNe.join(' · ')}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#4b3222] pt-3 text-xs">
                    {record ? (
                      <>
                        <span className="flex items-center gap-0.5 text-amber-400">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${s <= record.stars ? 'fill-amber-400' : 'text-[#5b3d2a]'}`}
                            />
                          ))}
                        </span>
                        <span className="font-mono-num text-[#d8c1a3]">
                          उत्कृष्ट: {record.bestTimeSec}s
                        </span>
                      </>
                    ) : (
                      <span className="text-[#b89b79]">
                        {unlocked ? (isSelected ? 'छानिएको छ' : 'खेल्न तयार') : 'अघिल्लो तह जित्नुहोस्'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Trophy Room & Achievements */}
        <TrophyRoom save={save} />

        {/* How to play + Controls */}
        <section id="howto" className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
          <div className="md:col-span-5 overflow-hidden rounded-2xl bg-[#2c1c13] ring-1 ring-[#5d3d28]/60">
            {!routerError ? (
              <img
                src={ROUTER_IMG}
                alt="रङ्गीचङ्गी तार र झारु भएको वाइ-फाइ राउटर"
                referrerPolicy="no-referrer"
                onError={() => setRouterError(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-[#332116] text-amber-300">
                राउटरका ४ बत्ती
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-6">
            <div>
              <h2 className="font-display text-3xl text-[#fff4dc]">कसरी खेल्ने?</h2>
              <p className="mt-1 text-sm text-[#cbb08c]">
                समय सकिनुअघि राउटरका चारवटै बत्ती हरियो बनाउनुहोस्:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-[#ead7bd]">
                <div className="border-t border-[#4b3222] pt-3">
                  <strong className="text-amber-300">०१. बत्ती र झमेला हेर्नुहोस्</strong>
                  <p className="mt-1 text-[#d5bca0]">
                    पावर प्लग जोड्नुहोस्, अनि तार, सिग्नल र पासवर्ड मिनी-गेम पूरा गर्नुहोस्।
                  </p>
                </div>
                <div className="border-t border-[#4b3222] pt-3">
                  <strong className="text-amber-300">०२. हजुरआमालाई रोक्नुहोस्</strong>
                  <p className="mt-1 text-[#d5bca0]">
                    उहाँ दराज वा राउटरतिर लाग्दा नजिक गएर रोक्नुहोस्, नत्र टिभी वा चस्माले अल्मल्याउनुहोस्!
                  </p>
                </div>
                <div className="border-t border-[#4b3222] pt-3">
                  <strong className="text-amber-300">०३. खाजाको दुविधा</strong>
                  <p className="mt-1 text-[#d5bca0]">
                    खाँदा पेट भरिन्छ र हिँडाइ ढिलो हुन्छ; नखाँदा हजुरआमाको रिस बढ्छ!
                  </p>
                </div>
                <div className="border-t border-[#4b3222] pt-3">
                  <strong className="text-amber-300">०४. हार हुने ३ कारण</strong>
                  <p className="mt-1 text-[#d5bca0]">
                    समय सकियो, रिस १००% भयो (ममीलाई फोन!), वा पेट १००% भरियो (सोफामा निदाइयो!)।
                  </p>
                </div>
              </div>
            </div>

            <div id="controls" className="border-t border-[#4b3222] pt-4 text-sm text-[#e3ceb0]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="font-bold text-[#fff4dc]">पीसी (कम्प्युटर)</div>
                  <p className="mt-0.5 text-[#cbb08c]">
                    WASD / Arrow ले हिँड्ने · E ले चलाउने/खाने · Q ले खाजा नखाने
                  </p>
                </div>
                <div>
                  <div className="font-bold text-[#fff4dc]">मोबाइल</div>
                  <p className="mt-0.5 text-[#cbb08c]">
                    ट्याप गरेर हिँड्ने र चलाउने · खाजा कार्ड स्वाइप गरेर अस्वीकार गर्ने
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
