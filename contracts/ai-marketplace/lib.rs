//! PiRC-14: Pi AI Marketplace Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Buy/sell PiRC-3 AI Agents with one-time or PiRC-2 subscription payment,
//! 1-5 star on-chain ratings, DAO fraud reporting/delisting, and automatic
//! 80% Developer / 10% Treasury / 10% PiRC Ecosystem Fund revenue split.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct AgentListing {
    pub agent_id: u64,
    pub developer: Address,
    pub name: String,
    pub description: String,
    pub agent_type: Symbol,
    pub price_pi: i128,
    pub is_subscription: bool,
    pub performance_history: String,
    pub audit_score: u32,
    pub rating_sum: u32,
    pub rating_count: u32,
    pub report_count: u32,
    pub delisted: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct AgentReview {
    pub reviewer: Address,
    pub stars: u32,
    pub review: String,
    pub timestamp: u64,
}

#[contracttype]
pub enum MarketKey {
    NextId,
    Listing(u64),
    Purchased(u64, Address),
    Reviews(u64),
    DeveloperEarnings(Address),
    TreasuryBalance,
    EcosystemFundBalance,
}

#[contract]
pub struct AiMarketplaceContract;

#[contractimpl]
impl AiMarketplaceContract {
    /// List a PiRC-3 AI Agent on the marketplace with metadata, pricing, and audit score.
    pub fn list_agent(
        env: Env,
        developer: Address,
        name: String,
        description: String,
        agent_type: Symbol,
        price_pi: i128,
        is_subscription: bool,
        performance_history: String,
        audit_score: u32,
    ) -> u64 {
        developer.require_auth();
        assert!(price_pi > 0, "price must be positive");
        assert!(audit_score <= 100, "audit score must be 0-100");

        let agent_id: u64 = env.storage().instance().get(&MarketKey::NextId).unwrap_or(1);
        let listing = AgentListing {
            agent_id,
            developer: developer.clone(),
            name,
            description,
            agent_type,
            price_pi,
            is_subscription,
            performance_history,
            audit_score,
            rating_sum: 0,
            rating_count: 0,
            report_count: 0,
            delisted: false,
        };

        env.storage()
            .persistent()
            .set(&MarketKey::Listing(agent_id), &listing);
        env.storage().instance().set(&MarketKey::NextId, &(agent_id + 1));
        env.events()
            .publish((symbol_short!("mkt_list"), agent_id), (developer, price_pi));
        agent_id
    }

    /// Purchase an AI Agent and auto-split revenue: 80% Developer, 10% Treasury, 10% Ecosystem Fund.
    pub fn buy_agent(env: Env, buyer: Address, agent_id: u64) {
        buyer.require_auth();
        let listing: AgentListing = env
            .storage()
            .persistent()
            .get(&MarketKey::Listing(agent_id))
            .expect("agent listing not found");
        assert!(!listing.delisted, "agent has been delisted");

        // 80% Developer / 10% Treasury / 10% PiRC Ecosystem Fund
        let treasury_share = (listing.price_pi * 10) / 100;
        let ecosystem_share = (listing.price_pi * 10) / 100;
        let dev_share = listing.price_pi - treasury_share - ecosystem_share;

        let dev_bal: i128 = env
            .storage()
            .persistent()
            .get(&MarketKey::DeveloperEarnings(listing.developer.clone()))
            .unwrap_or(0);
        env.storage().persistent().set(
            &MarketKey::DeveloperEarnings(listing.developer.clone()),
            &(dev_bal + dev_share),
        );

        let tr_bal: i128 = env
            .storage()
            .instance()
            .get(&MarketKey::TreasuryBalance)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&MarketKey::TreasuryBalance, &(tr_bal + treasury_share));

        let eco_bal: i128 = env
            .storage()
            .instance()
            .get(&MarketKey::EcosystemFundBalance)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&MarketKey::EcosystemFundBalance, &(eco_bal + ecosystem_share));

        env.storage()
            .persistent()
            .set(&MarketKey::Purchased(agent_id, buyer.clone()), &true);
        env.events().publish(
            (symbol_short!("mkt_buy"), agent_id),
            (buyer, dev_share, treasury_share, ecosystem_share),
        );
    }

    /// Rate a purchased AI Agent (1-5 stars) and store review on-chain.
    pub fn rate_agent(env: Env, buyer: Address, agent_id: u64, stars: u32, review: String) {
        buyer.require_auth();
        assert!(stars >= 1 && stars <= 5, "stars must be between 1 and 5");

        let purchased: bool = env
            .storage()
            .persistent()
            .get(&MarketKey::Purchased(agent_id, buyer.clone()))
            .unwrap_or(false);
        assert!(purchased, "only verified buyers can rate");

        let mut listing: AgentListing = env
            .storage()
            .persistent()
            .get(&MarketKey::Listing(agent_id))
            .expect("agent listing not found");
        listing.rating_sum += stars;
        listing.rating_count += 1;
        env.storage()
            .persistent()
            .set(&MarketKey::Listing(agent_id), &listing);

        let mut reviews: Vec<AgentReview> = env
            .storage()
            .persistent()
            .get(&MarketKey::Reviews(agent_id))
            .unwrap_or(Vec::new(&env));
        reviews.push_back(AgentReview {
            reviewer: buyer.clone(),
            stars,
            review,
            timestamp: env.ledger().timestamp(),
        });
        env.storage()
            .persistent()
            .set(&MarketKey::Reviews(agent_id), &reviews);
        env.events()
            .publish((symbol_short!("mkt_rate"), agent_id), (buyer, stars));
    }

    /// Report a fraudulent AI Agent for DAO review and delisting.
    pub fn report_agent(env: Env, reporter: Address, agent_id: u64, reason: String) {
        reporter.require_auth();
        let mut listing: AgentListing = env
            .storage()
            .persistent()
            .get(&MarketKey::Listing(agent_id))
            .expect("agent listing not found");
        listing.report_count += 1;
        env.storage()
            .persistent()
            .set(&MarketKey::Listing(agent_id), &listing);
        env.events()
            .publish((symbol_short!("mkt_rep"), agent_id), (reporter, reason));
    }
}
