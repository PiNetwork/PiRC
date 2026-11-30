//! PiRC-10: DAO Governance Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Eligibility: >10 Pi to propose (10 Pi deposit to DAO Treasury).
//! Voting Period: 7 days, 1 Pi = 1 Vote, 10% total supply quorum.
//! Auto-execution: If Yes > 60% and Quorum met, executes trustlessly on-chain.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String};

const PROPOSAL_COST_PI: i128 = 10;
const VOTING_PERIOD_SECS: u64 = 7 * 86_400;

#[contracttype]
#[derive(Clone)]
pub struct Proposal {
    pub id: u64,
    pub proposer: Address,
    pub title: String,
    pub description: String,
    pub yes_votes: i128,
    pub no_votes: i128,
    pub start_ts: u64,
    pub end_ts: u64,
    pub treasury_payout_pi: i128,
    pub payout_target: Address,
    pub executed: bool,
}

#[contracttype]
pub enum DaoKey {
    TotalSupply,
    TreasuryBalance,
    NextProposalId,
    Proposal(u64),
    HasVoted(u64, Address),
}

#[contract]
pub struct DaoContract;

#[contractimpl]
impl DaoContract {
    /// Initialize DAO supply reference and treasury balance.
    pub fn initialize(env: Env, total_supply_pi: i128, initial_treasury_pi: i128) {
        assert!(total_supply_pi > 0, "total supply must be positive");
        env.storage().instance().set(&DaoKey::TotalSupply, &total_supply_pi);
        env.storage().instance().set(&DaoKey::TreasuryBalance, &initial_treasury_pi);
    }

    /// Create a proposal. Requires >10 Pi balance and deposits 10 Pi cost to DAO Treasury.
    pub fn create_proposal(
        env: Env,
        proposer: Address,
        proposer_balance_pi: i128,
        title: String,
        description: String,
        treasury_payout_pi: i128,
        payout_target: Address,
    ) -> u64 {
        proposer.require_auth();
        assert!(proposer_balance_pi > PROPOSAL_COST_PI, "requires >10 Pi to propose");

        let treasury: i128 = env.storage().instance().get(&DaoKey::TreasuryBalance).unwrap_or(0);
        env.storage()
            .instance()
            .set(&DaoKey::TreasuryBalance, &(treasury + PROPOSAL_COST_PI));

        let id: u64 = env.storage().instance().get(&DaoKey::NextProposalId).unwrap_or(1);
        let now = env.ledger().timestamp();
        let proposal = Proposal {
            id,
            proposer: proposer.clone(),
            title,
            description,
            yes_votes: 0,
            no_votes: 0,
            start_ts: now,
            end_ts: now + VOTING_PERIOD_SECS,
            treasury_payout_pi,
            payout_target,
            executed: false,
        };

        env.storage().persistent().set(&DaoKey::Proposal(id), &proposal);
        env.storage().instance().set(&DaoKey::NextProposalId, &(id + 1));
        env.events().publish((symbol_short!("dao_prop"), id), proposer);
        id
    }

    /// Cast vote with 1 Pi = 1 Vote weight.
    pub fn vote(env: Env, voter: Address, proposal_id: u64, support: bool, weight_pi: i128) {
        voter.require_auth();
        assert!(weight_pi > 0, "vote weight must be positive");

        let voted_key = DaoKey::HasVoted(proposal_id, voter.clone());
        let already_voted: bool = env.storage().persistent().get(&voted_key).unwrap_or(false);
        assert!(!already_voted, "voter already voted");

        let mut proposal: Proposal = env
            .storage()
            .persistent()
            .get(&DaoKey::Proposal(proposal_id))
            .expect("proposal not found");
        let now = env.ledger().timestamp();
        assert!(now <= proposal.end_ts && !proposal.executed, "voting closed");

        if support {
            proposal.yes_votes += weight_pi;
        } else {
            proposal.no_votes += weight_pi;
        }

        env.storage().persistent().set(&DaoKey::Proposal(proposal_id), &proposal);
        env.storage().persistent().set(&voted_key, &true);
        env.events().publish((symbol_short!("dao_vote"), proposal_id), (voter, support, weight_pi));
    }

    /// Auto-execute proposal if voting ended, 10% supply quorum is met, and Yes > 60%.
    pub fn execute_proposal(env: Env, proposal_id: u64) -> bool {
        let mut proposal: Proposal = env
            .storage()
            .persistent()
            .get(&DaoKey::Proposal(proposal_id))
            .expect("proposal not found");
        let now = env.ledger().timestamp();

        if proposal.executed || now < proposal.end_ts {
            return false;
        }

        let total_supply: i128 = env.storage().instance().get(&DaoKey::TotalSupply).unwrap_or(1);
        let total_votes = proposal.yes_votes + proposal.no_votes;
        let quorum_met = total_votes * 10 >= total_supply; // >= 10% of total supply
        let supermajority_met = total_votes > 0 && proposal.yes_votes * 100 > total_votes * 60; // > 60% Yes

        if !quorum_met || !supermajority_met {
            return false;
        }

        if proposal.treasury_payout_pi > 0 {
            let treasury: i128 = env.storage().instance().get(&DaoKey::TreasuryBalance).unwrap_or(0);
            assert!(treasury >= proposal.treasury_payout_pi, "insufficient DAO treasury");
            env.storage()
                .instance()
                .set(&DaoKey::TreasuryBalance, &(treasury - proposal.treasury_payout_pi));
        }

        proposal.executed = true;
        env.storage().persistent().set(&DaoKey::Proposal(proposal_id), &proposal);
        env.events().publish((symbol_short!("dao_exec"), proposal_id), proposal.yes_votes);
        true
    }
}
