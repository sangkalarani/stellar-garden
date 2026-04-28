#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env};

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum Phase {
    Seed,
    Sprout,
    Bud,
    Bloom,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Flower {
    pub phase: Phase,
    pub waters: u32,
    pub planted_at: u64,
    pub last_watered: u64,
}

#[contracttype]
pub enum DataKey {
    Flower(Address),
    TotalPlanted,
}

const WATERS_PER_PHASE: u32 = 2;

const PERSISTENT_TTL_THRESHOLD: u32 = 17_280;
const PERSISTENT_TTL_EXTEND: u32 = 120_960;
const INSTANCE_TTL_THRESHOLD: u32 = 17_280;
const INSTANCE_TTL_EXTEND: u32 = 120_960;

#[contract]
pub struct StellarGardenContract;

#[contractimpl]
impl StellarGardenContract {
    pub fn plant(env: Env, user: Address) -> Flower {
        user.require_auth();

        let key = DataKey::Flower(user.clone());

        if env.storage().persistent().has(&key) {
            panic!("You already have a flower! Reset first.");
        }

        let flower = Flower {
            phase: Phase::Seed,
            waters: 0,
            planted_at: env.ledger().timestamp(),
            last_watered: 0,
        };

        env.storage().persistent().set(&key, &flower);
        env.storage().persistent().extend_ttl(&key, PERSISTENT_TTL_THRESHOLD, PERSISTENT_TTL_EXTEND);

        let total_key = DataKey::TotalPlanted;
        let total: u32 = env.storage().instance().get(&total_key).unwrap_or(0);
        env.storage().instance().set(&total_key, &(total + 1));
        env.storage().instance().extend_ttl(INSTANCE_TTL_THRESHOLD, INSTANCE_TTL_EXTEND);

        env.events().publish((symbol_short!("plant"),), user);

        flower
    }

    pub fn water(env: Env, user: Address) -> Flower {
        user.require_auth();

        let key = DataKey::Flower(user.clone());

        let mut flower: Flower = env.storage().persistent().get(&key)
            .expect("No flower found! Plant one first.");

        if flower.phase == Phase::Bloom {
            panic!("Your flower has already fully bloomed!");
        }

        flower.waters += 1;
        flower.last_watered = env.ledger().timestamp();

        let phase_index: u32 = match flower.phase {
            Phase::Seed => 0,
            Phase::Sprout => 1,
            Phase::Bud => 2,
            Phase::Bloom => 3,
        };

        let waters_needed = WATERS_PER_PHASE * (phase_index + 1);
        if flower.waters >= waters_needed && phase_index < 3 {
            flower.phase = match phase_index + 1 {
                1 => Phase::Sprout,
                2 => Phase::Bud,
                _ => Phase::Bloom,
            };
        }

        env.storage().persistent().set(&key, &flower);
        env.storage().persistent().extend_ttl(&key, PERSISTENT_TTL_THRESHOLD, PERSISTENT_TTL_EXTEND);

        env.events().publish((symbol_short!("water"),), user);

        flower
    }

    pub fn reset(env: Env, user: Address) {
        user.require_auth();

        let key = DataKey::Flower(user.clone());

        if !env.storage().persistent().has(&key) {
            panic!("No flower to reset!");
        }

        env.storage().persistent().remove(&key);

        env.events().publish((symbol_short!("reset"),), user);
    }

    pub fn get_flower(env: Env, user: Address) -> Option<Flower> {
        let key = DataKey::Flower(user);
        env.storage().persistent().get(&key)
    }

    pub fn total_planted(env: Env) -> u32 {
        env.storage().instance().get(&DataKey::TotalPlanted).unwrap_or(0)
    }
}

mod test;
