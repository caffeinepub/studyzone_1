import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Order "mo:core/Order";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  // Required shared query transform for HTTP outcalls
  public shared query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    { input.response with headers = [] };
  };

  // ---- Stripe / Premium ----
  var stripeConfig : ?Stripe.StripeConfiguration = null;
  let premiumUsers = Map.empty<Principal, Bool>();

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  // Subscription checkout with 7-day free trial
  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let config = switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe is not configured") };
      case (?c) { c };
    };
    // Use first item for subscription; 7-day free trial
    let item = switch (items[0]) {
      case (i) { i };
    };
    await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
  };

  public shared ({ caller }) func grantPremiumAfterPayment(sessionId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let config = switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe is not configured") };
      case (?c) { c };
    };
    let status = await Stripe.getSessionStatus(config, sessionId, transform);
    switch (status) {
      case (#completed({ userPrincipal = ?principalText })) {
        let p = Principal.fromText(principalText);
        premiumUsers.add(p, true);
        true;
      };
      case (#completed({ userPrincipal = null })) {
        premiumUsers.add(caller, true);
        true;
      };
      case (#failed(_)) {
        false;
      };
    };
  };

  public query ({ caller }) func hasPremium() : async Bool {
    // Safe check without trapping for unregistered users
    switch (accessControlState.userRoles.get(caller)) {
      case (? #admin) { return true };
      case (? #user) {};
      case (_) { return false }; // unregistered or guest
    };
    switch (premiumUsers.get(caller)) {
      case (?true) { true };
      case (_) { false };
    };
  };

  // ---- User Profiles ----
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  module ChecklistItem {
    public type T = {
      text : Text;
      completed : Bool;
    };

    public func compare(a : T, b : T) : Order.Order {
      Text.compare(a.text, b.text);
    };
  };

  module Checklist {
    public type T = Map.Map<Text, ChecklistItem.T>;
  };

  type Note = {
    title : Text;
    content : Text;
  };

  module Note {
    public func compare(a : Note, b : Note) : Order.Order {
      Text.compare(a.title, b.title);
    };
  };

  module Notes {
    public type T = Map.Map<Text, Note>;
  };

  let userChecklists = Map.empty<Principal, Checklist.T>();
  let userNotes = Map.empty<Principal, Notes.T>();
  let userStudySessions = Map.empty<Principal, List.List<StudySession>>();

  type StudySession = {
    durationMinutes : Nat;
    distractionCount : Nat;
    sessionLabel : ?Text;
  };

  module StudySession {
    public func compare(a : StudySession, b : StudySession) : Order.Order {
      Nat.compare(a.durationMinutes, b.durationMinutes);
    };
  };

  // Checklist

  public shared ({ caller }) func addChecklistItem(text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add checklist items");
    };
    assert text.size() > 0;
    let current = switch (userChecklists.get(caller)) {
      case (null) { Map.empty<Text, ChecklistItem.T>() };
      case (?map) { map };
    };
    let newItem = { text; completed = false };
    current.add(text, newItem);
    userChecklists.add(caller, current);
  };

  public shared ({ caller }) func toggleChecklistItem(text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle checklist items");
    };
    let map = switch (userChecklists.get(caller)) {
      case (null) { Runtime.trap("Checklist does not exist!") };
      case (?map) { map };
    };
    let item = switch (map.get(text)) {
      case (null) { Runtime.trap("Checklist item does not exist!") };
      case (?item) { item };
    };
    let newItem = { item with completed = not item.completed };
    map.add(text, newItem);
  };

  public shared ({ caller }) func deleteChecklistItem(text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete checklist items");
    };
    let map = switch (userChecklists.get(caller)) {
      case (null) { Runtime.trap("Checklist does not exist!") };
      case (?map) { map };
    };
    map.remove(text);
  };

  public query ({ caller }) func getAllChecklistItems() : async [ChecklistItem.T] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view checklist items");
    };
    switch (userChecklists.get(caller)) {
      case (null) { [] };
      case (?map) { map.values().toArray().sort() };
    };
  };

  // Notes

  public shared ({ caller }) func saveNote(title : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save notes");
    };
    assert title.size() > 0;
    let current = switch (userNotes.get(caller)) {
      case (null) { Map.empty<Text, Note>() };
      case (?map) { map };
    };
    let newNote = { title; content };
    current.add(title, newNote);
    userNotes.add(caller, current);
  };

  public shared ({ caller }) func deleteNote(title : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete notes");
    };
    let map = switch (userNotes.get(caller)) {
      case (null) { Runtime.trap("Notes not found!") };
      case (?map) { map };
    };
    map.remove(title);
  };

  public query ({ caller }) func getAllNotes() : async [Note] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notes");
    };
    switch (userNotes.get(caller)) {
      case (null) { [] };
      case (?map) { map.values().toArray().sort() };
    };
  };

  // Study Sessions

  public shared ({ caller }) func recordStudySession(durationMinutes : Nat, distractionCount : Nat, sessionLabel : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record study sessions");
    };
    assert durationMinutes > 0;
    let newSession = {
      durationMinutes;
      distractionCount;
      sessionLabel;
    };
    let current = switch (userStudySessions.get(caller)) {
      case (null) { List.empty<StudySession>() };
      case (?list) { list };
    };
    current.add(newSession);
    userStudySessions.add(caller, current);
  };

  public query ({ caller }) func getAllStudySessions() : async [StudySession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view study sessions");
    };
    switch (userStudySessions.get(caller)) {
      case (null) { [] };
      case (?list) { list.toArray() };
    };
  };

  public query ({ caller }) func getStudyStats() : async {
    totalMinutes : Nat;
    totalSessions : Nat;
    averageDistractions : Float;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view study stats");
    };
    switch (userStudySessions.get(caller)) {
      case (null) {
        {
          totalMinutes = 0;
          totalSessions = 0;
          averageDistractions = 0.0;
        };
      };
      case (?list) {
        if (list.isEmpty()) {
          return {
            totalMinutes = 0;
            totalSessions = 0;
            averageDistractions = 0.0;
          };
        };

        var totalMinutes = 0;
        var totalDistractions = 0;

        for (session in list.values()) {
          totalMinutes += session.durationMinutes;
          totalDistractions += session.distractionCount;
        };

        let totalSessions = list.size();
        let avgDistractions = totalDistractions.toFloat() / totalSessions.toFloat();

        {
          totalMinutes;
          totalSessions;
          averageDistractions = avgDistractions;
        };
      };
    };
  };
};
