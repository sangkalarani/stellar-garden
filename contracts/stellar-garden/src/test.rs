#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env};

#[test]
fn test_plant_flower() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);
    let user = Address::generate(&env);

    let flower = client.plant(&user);
    assert_eq!(flower.phase, Phase::Seed);
    assert_eq!(flower.waters, 0);
}

#[test]
fn test_water_and_phase_progression() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);
    let user = Address::generate(&env);

    client.plant(&user);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Seed);
    assert_eq!(f.waters, 1);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Sprout);
    assert_eq!(f.waters, 2);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Sprout);
    assert_eq!(f.waters, 3);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Bud);
    assert_eq!(f.waters, 4);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Bud);
    assert_eq!(f.waters, 5);

    let f = client.water(&user);
    assert_eq!(f.phase, Phase::Bloom);
    assert_eq!(f.waters, 6);
}

#[test]
#[should_panic(expected = "already fully bloomed")]
fn test_cannot_water_bloom() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);
    let user = Address::generate(&env);

    client.plant(&user);
    for _ in 0..6 { client.water(&user); }

    client.water(&user);
}

#[test]
fn test_reset_and_replant() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);
    let user = Address::generate(&env);

    client.plant(&user);
    client.water(&user);
    client.reset(&user);

    let flower = client.get_flower(&user);
    assert!(flower.is_none());

    let f = client.plant(&user);
    assert_eq!(f.phase, Phase::Seed);
    assert_eq!(f.waters, 0);
}

#[test]
fn test_total_planted_counter() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);

    let user1 = Address::generate(&env);
    let user2 = Address::generate(&env);

    client.plant(&user1);
    assert_eq!(client.total_planted(), 1);

    client.plant(&user2);
    assert_eq!(client.total_planted(), 2);
}

#[test]
#[should_panic(expected = "already have a flower")]
fn test_cannot_plant_twice() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(StellarGardenContract, ());
    let client = StellarGardenContractClient::new(&env, &contract_id);
    let user = Address::generate(&env);

    client.plant(&user);
    client.plant(&user);
}
