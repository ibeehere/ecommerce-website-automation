Feature: Login functionality

  @smoke @regression @login
  Scenario Outline: Login with different credentials
    Given the user is on the login page
    When the user logs in with username "<username>" and password "<password>"
    Then the login result should be "<result>"

    Examples:
      | username      | password       | result  |
      | standard_user | secret_sauce   | success |
      | standard_user | wrong_password | failure |
      | invalid_user  | secret_sauce   | failure |

  @cart
  Scenario: Add backpack to cart
    Given the user is on the login page
    When the user logs in with username "standard_user" and password "secret_sauce"
    And the user adds the backpack to the cart

  @cart
  Scenario: Add backpack to cart
  Given the user is on the login page
  When the user logs in with username "standard_user" and password "secret_sauce"
  And the user adds the backpack to the cart
  Then the cart should contain "1" item

  @data
    Scenario: Login using test data
    Given the user is on the login page
    When the user logs in as a valid user
    Then the login result should be "success"

  @data
    Scenario: Login using invalid test data
    Given the user is on the login page
    When the user logs in as an invalid user
    Then the login result should be "failure"

    @cart
    Scenario: Add backpack to cart
    Given the user is on the login page
    When the user logs in with username "standard_user" and password "secret_sauce"
    And the user adds the backpack to the cart
    Then the cart should contain "1" item

      @cart @isolation
    Scenario: Verify cart is empty in a new scenario
    Given the user is on the login page
    When the user logs in with username "standard_user" and password "secret_sauce"
    Then the cart should be empty

      @authenticated
    Scenario: Access products page using saved session
    Given the user is already authenticated
    Then the products page should be displayed

      @authenticated
  Scenario: Access products page using saved session
    Given the user is already authenticated
    Then the products page should be displayed

    @auth_problem_user
    Scenario: Access products page as problem user
    Given the user is already authenticated
    Then the products page should be displayed 