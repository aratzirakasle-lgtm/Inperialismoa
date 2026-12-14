// Lehen Mundu Gerra · M2 · persistence foundation (not yet connected to screens).
// Sections 1, 2 and 3 are the existing storage modules (2.1, 2.2, 2.3–2.6).
// Strict snapshot format, no solutions or personal free text. passed/done are UI hints only.
const formatVersion = 1;
const schemas = {
  "1": {
    "fields": {
      "step": {
        "enum": [
          0,
          1,
          2,
          3
        ]
      },
      "a": {
        "tuple": [
          {
            "tuple": [
              {
                "enum": [
                  null,
                  "bel",
                  "fra",
                  "rus",
                  "east-first",
                  "both"
                ]
              },
              {
                "enum": [
                  null,
                  "bel",
                  "fra",
                  "rus",
                  "east-first",
                  "both"
                ]
              },
              {
                "enum": [
                  null,
                  "bel",
                  "fra",
                  "rus",
                  "east-first",
                  "both"
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  "delay",
                  "marne",
                  "stop",
                  "bel-res"
                ]
              },
              {
                "enum": [
                  null,
                  "delay",
                  "marne",
                  "stop",
                  "bel-res"
                ]
              },
              {
                "enum": [
                  null,
                  "delay",
                  "marne",
                  "stop",
                  "bel-res"
                ]
              },
              {
                "enum": [
                  null,
                  "delay",
                  "marne",
                  "stop",
                  "bel-res"
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  "taxi",
                  "troops",
                  "map",
                  "report"
                ]
              },
              {
                "enum": [
                  null,
                  "taxi",
                  "troops",
                  "map",
                  "report"
                ]
              },
              {
                "enum": [
                  null,
                  "taxi",
                  "troops",
                  "map",
                  "report"
                ]
              },
              {
                "enum": [
                  null,
                  "taxi",
                  "troops",
                  "map",
                  "report"
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  "1914",
                  "belg",
                  "tax",
                  "rus",
                  "mar",
                  "40"
                ]
              },
              {
                "enum": [
                  null,
                  "1914",
                  "belg",
                  "tax",
                  "rus",
                  "mar",
                  "40"
                ]
              },
              {
                "enum": [
                  null,
                  "1914",
                  "belg",
                  "tax",
                  "rus",
                  "mar",
                  "40"
                ]
              },
              {
                "enum": [
                  null,
                  "1914",
                  "belg",
                  "tax",
                  "rus",
                  "mar",
                  "40"
                ]
              }
            ]
          }
        ]
      },
      "passed": {
        "tuple": [
          {
            "enum": [
              false,
              true
            ]
          },
          {
            "enum": [
              false,
              true
            ]
          },
          {
            "enum": [
              false,
              true
            ]
          },
          {
            "enum": [
              false,
              true
            ]
          }
        ]
      },
      "causalPassed": {
        "enum": [
          false,
          true
        ]
      },
      "review": {
        "tuple": [
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  "A",
                  "B",
                  "C",
                  "D"
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  "A",
                  "B",
                  "C",
                  "D"
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  "A",
                  "B",
                  "C",
                  "D"
                ]
              }
            ]
          }
        ]
      }
    },
    "optional": {}
  },
  "2": {
    "fields": {
      "page": {
        "enum": [
          0,
          1,
          2,
          3,
          4,
          5
        ]
      },
      "map": {
        "tuple": [
          {
            "enum": [
              null,
              "west",
              "east",
              "tannenberg",
              "masurian"
            ]
          },
          {
            "enum": [
              null,
              "west",
              "east",
              "tannenberg",
              "masurian"
            ]
          },
          {
            "enum": [
              null,
              "west",
              "east",
              "tannenberg",
              "masurian"
            ]
          },
          {
            "enum": [
              null,
              "west",
              "east",
              "tannenberg",
              "masurian"
            ]
          }
        ]
      },
      "order": {
        "tuple": [
          {
            "enum": [
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          {
            "enum": [
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          {
            "enum": [
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          {
            "enum": [
              "fr",
              "ru",
              "de",
              "loss"
            ]
          }
        ]
      },
      "links": {
        "fields": {},
        "optional": {
          "fr": {
            "enum": [
              "",
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          "ru": {
            "enum": [
              "",
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          "de": {
            "enum": [
              "",
              "fr",
              "ru",
              "de",
              "loss"
            ]
          },
          "loss": {
            "enum": [
              "",
              "fr",
              "ru",
              "de",
              "loss"
            ]
          }
        }
      },
      "report": {
        "enum": [
          null,
          0,
          1,
          2
        ]
      },
      "passed": {
        "tuple": [
          {
            "enum": [
              false,
              true
            ]
          },
          {
            "enum": [
              false,
              true
            ]
          },
          {
            "enum": [
              false,
              true
            ]
          }
        ]
      }
    },
    "optional": {}
  },
  "3": {
    "fields": {
      "done": {
        "enum": [
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12
        ]
      },
      "answers": {
        "tuple": [
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2,
                  3
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1,
                  2
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          },
          {
            "tuple": [
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              },
              {
                "enum": [
                  null,
                  0,
                  1
                ]
              }
            ]
          }
        ]
      }
    },
    "optional": {}
  }
};

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function matches(value, rule) {
  if (rule.enum) return rule.enum.includes(value);
  if (rule.tuple) {
    return Array.isArray(value) && value.length === rule.tuple.length &&
      rule.tuple.every((r,i) => Object.hasOwn(value,i) && matches(value[i],r));
  }
  if (!isObject(value)) return false;
  const fields = rule.fields, optional = rule.optional;
  return Object.entries(fields).every(([key,r]) => Object.hasOwn(value,key) && matches(value[key],r)) &&
    Object.keys(value).every(key => Object.hasOwn(fields,key) ||
      (Object.hasOwn(optional,key) && matches(value[key],optional[key])));
}

function validWarMission2Draft(section, state) {
  return Number.isInteger(section) && Object.hasOwn(schemas,section) && matches(state,schemas[section]);
}

function revisionNumber(value) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^(0|[1-9]\d*)$/.test(value)))
    throw new Error('Borradorraren berrikuspen baliogabea');
  const revision = Number(value);
  if (!Number.isSafeInteger(revision) || revision < 0)
    throw new Error('Borradorraren berrikuspen baliogabea');
  return revision;
}

function decodeRow(row, section) {
  if (!isObject(row) || row.format_version !== formatVersion || !validWarMission2Draft(section,row.state))
    throw new Error('Borradorraren formatua ez dator bat');
  const revision = revisionNumber(row.revision);
  if (!revision) throw new Error('Borradorraren berrikuspen baliogabea');
  return {state:row.state, revision};
}

function createWarMission2DraftStore({client,teamId,enabled=false,preview=false}={}) {
  // Opt-in from the authenticated student controller only. Standalone and preview never access Supabase.
  const active = enabled === true && preview !== true;
  if (active && (!client || typeof teamId !== 'string' || !teamId))
    throw new Error('Taldearen saioa falta da');
  async function load() {
    if (!active) return {status:'disabled',drafts:{}};
    const {data,error} = await client.from('ww1_mission2_team_drafts')
      .select('section,format_version,state,revision').eq('team_id',teamId);
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error('Borradorraren erantzun baliogabea');
    const drafts = {};
    for (const row of data) {
      const section = row?.section;
      if (!Number.isInteger(section) || Object.hasOwn(drafts,section))
        throw new Error('Borradorraren atala baliogabea');
      drafts[section] = decodeRow(row,section);
    }
    return {status:'ready',drafts};
  }
  async function save(section,state,expectedRevision) {
    if (!active) return {status:'disabled'};
    if (!validWarMission2Draft(section,state) ||
        !Number.isSafeInteger(expectedRevision) || expectedRevision < 0)
      throw new Error('Borradorraren formatua baliogabea');
    // Freeze the sent snapshot; the caller can continue editing while the RPC is in flight.
    const snapshot = JSON.parse(JSON.stringify(state));
    const {data,error} = await client.rpc('ww1_m2_save_draft',{
      p_team_id:teamId,p_section:section,p_format_version:formatVersion,
      p_state:snapshot,p_expected_revision:expectedRevision
    });
    if (error) throw error;
    if (!isObject(data)) throw new Error('Gordetze-erantzun baliogabea');
    if (data.status === 'completed') return {status:'completed'};
    if (data.status !== 'saved' && data.status !== 'conflict')
      throw new Error('Gordetze-erantzun baliogabea');
    const revision = revisionNumber(data.revision);
    if (data.status === 'conflict' && revision === 0 && data.state === null)
      return {status:'conflict',revision:0,state:null};
    const row = decodeRow(data,section);
    if (data.status === 'saved' && revision !== expectedRevision + 1)
      throw new Error('Gordetze-berrikuspen baliogabea');
    // Conflict is never automatically retried with a new revision: do not overwrite a teammate.
    return {status:data.status,...row};
  }
  return {load,save};
}

export {validWarMission2Draft,createWarMission2DraftStore};
